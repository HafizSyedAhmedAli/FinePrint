package com.fineprint.api.ingestion;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.util.unit.DataSize;

/** Limits that protect the server from huge or useless input. */
@ConfigurationProperties("app.ingestion")
public record IngestionProperties(
    DataSize maxFileSize, int maxPages, int maxTextChars, int minTextChars) {}
