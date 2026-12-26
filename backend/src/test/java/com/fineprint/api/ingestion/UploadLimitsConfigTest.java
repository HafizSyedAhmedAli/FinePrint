package com.fineprint.api.ingestion;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.boot.env.YamlPropertySourceLoader;
import org.springframework.core.env.PropertySource;
import org.springframework.core.io.ClassPathResource;
import org.springframework.util.unit.DataSize;

/**
 * The upload page, the file check in the browser and the FAQ all promise 10 MB. If the server
 * setting drifts from that, users upload a file the browser accepts and the server refuses.
 */
class UploadLimitsConfigTest {

  private static final DataSize PROMISED = DataSize.ofMegabytes(10);

  private final PropertySource<?> config = load();

  private static PropertySource<?> load() {
    try {
      List<PropertySource<?>> sources =
          new YamlPropertySourceLoader()
              .load("application", new ClassPathResource("application.yaml"));
      return sources.get(0);
    } catch (Exception e) {
      throw new IllegalStateException(e);
    }
  }

  private DataSize size(String key) {
    return DataSize.parse(String.valueOf(config.getProperty(key)));
  }

  @Test
  void ingestionAcceptsTheFileSizeThatTheUiPromises() {
    assertThat(size("app.ingestion.max-file-size")).isEqualTo(PROMISED);
  }

  @Test
  void multipartLimitsLeaveRoomForTheFileAndItsEnvelope() {
    assertThat(size("spring.servlet.multipart.max-file-size")).isGreaterThanOrEqualTo(PROMISED);
    assertThat(size("spring.servlet.multipart.max-request-size"))
        .isGreaterThan(size("spring.servlet.multipart.max-file-size"));
  }
}
