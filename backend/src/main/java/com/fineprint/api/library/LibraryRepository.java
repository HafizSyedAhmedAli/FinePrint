package com.fineprint.api.library;

import com.fineprint.api.analysis.AnalysisResult;
import com.fineprint.api.analysis.Finding;
import com.fineprint.api.crypto.FieldCipher;
import com.fineprint.api.crypto.UnreadableValueException;
import com.fineprint.api.ingestion.SourceType;
import com.fineprint.api.scoring.Category;
import com.fineprint.api.scoring.Severity;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/** Every query that reads or deletes is limited to one user, so ownership cannot be skipped. */
@Repository
public class LibraryRepository {

  private static final Logger log = LoggerFactory.getLogger(LibraryRepository.class);

  private static final String SUMMARY =
      "SELECT id, title, source_type, score, classifier_version, ruleset_version, created_at "
          + "FROM analyses";

  private final JdbcClient jdbc;
  private final FieldCipher cipher;

  public LibraryRepository(JdbcClient jdbc, FieldCipher cipher) {
    this.jdbc = jdbc;
    this.cipher = cipher;
  }

  public void insert(UUID id, UUID userId, String title, SourceType source, AnalysisResult result) {
    jdbc.sql(
            """
        INSERT INTO analyses (id, user_id, title, source_type, text_hash,
          classifier_version, ruleset_version, score)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """)
        .params(
            id,
            userId,
            cipher.encrypt(title, id.toString()),
            source.name(),
            result.textHash(),
            result.classifier().name() + "-" + result.classifier().version(),
            result.rulesetVersion(),
            result.score())
        .update();

    for (Finding f : result.findings()) {
      jdbc.sql(
              """
          INSERT INTO findings (analysis_id, category, severity, confidence, clause_position,
            evidence_start, evidence_end, evidence_text, reasons, safeguards, counted_in_score)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          """)
          .params(
              id,
              f.category().name(),
              f.severity().name(),
              f.confidence(),
              f.clausePosition(),
              f.evidenceStart(),
              f.evidenceEnd(),
              cipher.encrypt(f.evidenceText(), id.toString()),
              String.join(",", f.reasons()),
              String.join(",", f.safeguards()),
              f.countedInScore())
          .update();
    }
  }

  public List<SavedSummary> list(UUID userId, int limit, long offset) {
    return jdbc.sql(SUMMARY + " WHERE user_id = ? ORDER BY created_at DESC, id LIMIT ? OFFSET ?")
        .params(userId, limit, offset)
        .query((rs, row) -> summary(rs))
        .list();
  }

  /** Everything one user has saved, newest first. Used by the data export. */
  public List<SavedSummary> listAll(UUID userId) {
    return jdbc.sql(SUMMARY + " WHERE user_id = ? ORDER BY created_at DESC, id")
        .param(userId)
        .query((rs, row) -> summary(rs))
        .list();
  }

  public long count(UUID userId) {
    return jdbc.sql("SELECT count(*) FROM analyses WHERE user_id = ?")
        .param(userId)
        .query(Long.class)
        .single();
  }

  public Optional<SavedSummary> find(UUID userId, UUID id) {
    return jdbc.sql(SUMMARY + " WHERE user_id = ? AND id = ?")
        .params(userId, id)
        .query((rs, row) -> summary(rs))
        .optional();
  }

  /**
   * Call only after {@link #find} has confirmed who owns the analysis.
   *
   * @throws UnreadableAnalysisException when the encrypted evidence cannot be read
   */
  public List<Finding> findings(UUID analysisId) {
    try {
      return jdbc.sql("SELECT * FROM findings WHERE analysis_id = ? ORDER BY evidence_start, id")
          .param(analysisId)
          .query(
              (rs, row) ->
                  new Finding(
                      Category.valueOf(rs.getString("category")),
                      Severity.valueOf(rs.getString("severity")),
                      rs.getDouble("confidence"),
                      rs.getInt("clause_position"),
                      rs.getInt("evidence_start"),
                      rs.getInt("evidence_end"),
                      cipher.decrypt(rs.getString("evidence_text"), analysisId.toString()),
                      codes(rs.getString("reasons")),
                      codes(rs.getString("safeguards")),
                      rs.getBoolean("counted_in_score")))
          .list();
    } catch (UnreadableValueException e) {
      log.warn("Findings of saved analysis {} could not be decrypted", analysisId);
      throw new UnreadableAnalysisException();
    }
  }

  /** Findings go with it through the cascade. */
  public boolean delete(UUID userId, UUID id) {
    return jdbc.sql("DELETE FROM analyses WHERE user_id = ? AND id = ?").params(userId, id).update()
        > 0;
  }

  public void deleteAll(UUID userId) {
    jdbc.sql("DELETE FROM analyses WHERE user_id = ?").param(userId).update();
  }

  /** A title that cannot be decrypted must not break the whole list: the row is marked instead. */
  private SavedSummary summary(ResultSet rs) throws SQLException {
    UUID id = rs.getObject("id", UUID.class);
    String title;
    boolean readable = true;
    try {
      title = cipher.decrypt(rs.getString("title"), id.toString());
    } catch (UnreadableValueException e) {
      // Say which row, never what was in it.
      log.warn("Saved analysis {} could not be decrypted: another key or damaged data", id);
      title = "";
      readable = false;
    }
    return new SavedSummary(
        id,
        title,
        SourceType.valueOf(rs.getString("source_type")),
        rs.getInt("score"),
        rs.getString("classifier_version"),
        rs.getString("ruleset_version"),
        rs.getObject("created_at", OffsetDateTime.class).toInstant(),
        readable);
  }

  private static List<String> codes(String joined) {
    return joined.isEmpty() ? List.of() : Arrays.asList(joined.split(","));
  }
}
