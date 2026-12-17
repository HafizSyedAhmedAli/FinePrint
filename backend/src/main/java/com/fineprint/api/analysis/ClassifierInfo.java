package com.fineprint.api.analysis;

/**
 * Says which classifier produced the categories. {@code trainedModel} is false for the keyword
 * stand-in, so a result is never presented as coming from a trained model when it did not.
 */
public record ClassifierInfo(String name, String version, boolean trainedModel) {}
