package com.fineprint.api.auth;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Test-only endpoint that lets the tests prove the /api/v1/admin/** role rule works. */
@RestController
class RoleProbeController {

  @GetMapping("/api/v1/admin/probe")
  String probe() {
    return "admin-ok";
  }
}
