---
title: "Risk Register - shared-http-client"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.76.0"
---
# Risk Register - shared-http-client

**Feature:** 0000099-shared-http-client
**Version:** 0.76.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-229 | technical | A JSON body of `null` reads like a 404 | low | medium | `GONE` is a unique symbol | open |
| R-230 | technical | A client loses a header or cap | medium | medium | Tests pin exact URLs, headers, and caps | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-087 | Existing tests pin client behaviour | The mutation runner catches the slip | open |
