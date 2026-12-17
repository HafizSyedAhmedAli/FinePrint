package com.fineprint.api.scoring;

import java.util.List;

/**
 * The outcome of the severity rules for one clause. {@code reasons} are the risk factors found and
 * {@code safeguards} are the protections found; each safeguard lowered the severity by one step.
 * Both are stable codes, so explanation templates can be attached to them later.
 */
public record Assessment(Severity severity, List<String> reasons, List<String> safeguards) {}
