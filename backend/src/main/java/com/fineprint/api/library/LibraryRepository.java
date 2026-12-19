package com.fineprint.api.library;

import com.fineprint.api.analysis.AnalysisResult;
import com.fineprint.api.analysis.Finding;
import com.fineprint.api.crypto.FieldCipher;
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
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/** Every query that reads or deletes is limited to one user, so ownership cannot be skipped. */
@Repository
public class LibraryRepository {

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

  /** Call only after {@link #find} has confirmed who owns the analysis. */
  public List<Finding> findings(UUID analysisId) {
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
  }

  /** Findings go with it through the cascade. */
  public boolean delete(UUID userId, UUID id) {
    return jdbc.sql("DELETE FROM analyses WHERE user_id = ? AND id = ?").params(userId, id).update()
        > 0;
  }

  public void deleteAll(UUID userId) {
    jdbc.sql("DELETE FROM analyses WHERE user_id = ?").param(userId).update();
  }

  private SavedSummary summary(ResultSet rs) throws SQLException {
    UUID id = rs.getObject("id", UUID.class);
    return new SavedSummary(
        id,
        cipher.decrypt(rs.getString("title"), id.toString()),
        SourceType.valueOf(rs.getString("source_type")),
        rs.getInt("score"),
        rs.getString("classifier_version"),
        rs.getString("ruleset_version"),
        rs.getObject("created_at", OffsetDateTime.class).toInstant());
  }

  private static List<String> codes(String joined) {
    return joined.isEmpty() ? List.of() : Arrays.asList(joined.split(","));
  }
}
