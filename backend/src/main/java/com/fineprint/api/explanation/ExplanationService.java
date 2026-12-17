package com.fineprint.api.explanation;

import com.fineprint.api.analysis.Finding;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ExplanationService {

  private final ExplanationRepository repository;

  public ExplanationService(ExplanationRepository repository) {
    this.repository = repository;
  }

  /** The templates needed for these findings, one per category and severity. */
  public List<Explanation> forFindings(List<Finding> findings) {
    if (findings.isEmpty()) {
      return List.of();
    }
    return repository.findAll().stream()
        .filter(
            e ->
                findings.stream()
                    .anyMatch(f -> f.category() == e.category() && f.severity() == e.severity()))
        .toList();
  }
}
