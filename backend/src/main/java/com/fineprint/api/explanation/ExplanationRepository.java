package com.fineprint.api.explanation;

import com.fineprint.api.scoring.Category;
import com.fineprint.api.scoring.Severity;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/** Reads the explanation templates seeded by Flyway. */
@Repository
public class ExplanationRepository {

  private final JdbcClient jdbc;

  public ExplanationRepository(JdbcClient jdbc) {
    this.jdbc = jdbc;
  }

  public List<Explanation> findAll() {
    return jdbc.sql(
            "SELECT category, severity, text_en, text_ur, reviewed FROM explanation_templates")
        .query(
            (rs, row) ->
                new Explanation(
                    Category.valueOf(rs.getString("category")),
                    Severity.valueOf(rs.getString("severity")),
                    rs.getString("text_en"),
                    rs.getString("text_ur"),
                    rs.getBoolean("reviewed")))
        .list();
  }
}
