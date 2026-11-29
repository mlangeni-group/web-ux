# Security Policy

## Supported Versions

Security fixes are applied to the latest published release of
`@mlangeni-group/web-ux`. The npm package and repository should be kept on the
latest release; fixes for older releases are handled on a best-effort basis.

| Version | Supported |
| --- | --- |
| Latest published release | Yes |
| Previous releases | Best effort |

## Reporting a Vulnerability

Please do not report security vulnerabilities through public GitHub issues.
Use GitHub's private vulnerability reporting feature:

1. Open the [Security tab](https://github.com/mlangeni-group/web-ux/security).
2. Choose **Advisories**.
3. Click **Report a vulnerability**.

If private vulnerability reporting is unavailable, contact the repository
maintainers privately through GitHub and include the project name and affected
release.

Include as much of the following as is safe and relevant:

- A description of the issue and potential impact
- Affected versions and affected browser/runtime versions
- Minimal reproducible example or proof of concept
- Network, origin, storage, or encryption configuration involved
- Suggested remediation, if known
- Whether the issue is already known publicly

Please avoid publishing credentials or secrets. Redact tokens, cookies,
private keys, customer data, and authorization headers.

## Response Process

We aim to acknowledge reports within 5 business days and will communicate
status as investigation progresses. We may ask for additional information,
samples, or an environment suitable for reproduction.

After confirming a vulnerability, maintainers will determine an affected
version range, prepare a fix and tests, and coordinate disclosure timing with
the reporter. Fixes will be published as a package release and a GitHub
Security Advisory when practical.

## Safe Harbor

We support good-faith security research that:

- Uses test accounts and data you control
- Does not degrade availability or privacy
- Does not access, modify, or destroy data belonging to others
- Stops after establishing a vulnerability and does not attempt further impact
- Gives maintainers reasonable time to investigate and remediate

Actions outside this policy or made for malicious, destructive, or extortionate
purposes are not authorized.
