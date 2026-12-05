# Production deployment

GitHub Actions deploys this repository's `main` to the existing `toolmatchbook-site` Cloudflare Worker. It installs the locked dependencies, runs the tests, builds with `PUBLIC_TELEMETRY=true`, validates the assets and `Analytics` binding, and then smoke-tests the public site.

Configure the repository Actions secret `CLOUDFLARE_API_TOKEN` using the Worker-scoped external CI/CD token from Cloudflare. Do not use a global key or commit a token. Without the secret the workflow validates the build but skips publishing. A manual run can be launched on `main` in the Actions tab.

After a release, check the Actions log for an actual Worker deployment ID and the HTTPS smoke-test result. A green run without a deployment ID is not evidence that production changed.
