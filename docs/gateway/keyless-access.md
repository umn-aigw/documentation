# Sign In With Entra ID (Coming Soon)

> [!IMPORTANT]
> **Not yet enabled.** Signing in to the AI Gateway with a University (Entra ID) token is planned and is not available yet. Keep using your API key as described in [API Keys and Access](/gateway/using-api-keys). This page will be updated, and the [Change Log](/gateway/changelog) will announce it, when token sign-in is turned on. Names and values below (such as the API scope) will be confirmed at launch.

Today every call to the AI Gateway uses a long-lived API key. Token sign-in lets you call the gateway with a short-lived access token from the University's Entra ID instead. Your access then follows your University group membership, and there is no key to copy, store, rotate or leak.

## What Changes

| | API key (today) | Entra ID token (coming soon) |
|---|---|---|
| What you send | `Authorization: Bearer sk-...` | `Authorization: Bearer <access token>` |
| Lifetime | Until deleted or blocked | About 60 to 90 minutes; get a new one as needed |
| Who you are | The key's owner and team | Your University account (or your application's identity) |
| Which team | The team the key was created under | Your team role, from your University group |
| When you leave the team | The key keeps working until someone blocks or deletes it | Access stops on its own (see [Leaving a Team](#leaving-a-team)) |
| Budgets, models, limits | Your team's settings | The same team settings |

The endpoint, routes, request format and models are the same. Only the credential changes.

## Who Can Use It

| Caller | How it gets a token | What to request |
|---|---|---|
| People (scripts, notebooks, command line) | Sign in with the Azure CLI (`az login`) and request a token | Nothing extra: your team's University group is given the team role |
| Applications outside Azure | OAuth client credentials flow with a certificate | An application registration with the team role |
| Azure workloads (App Service, Functions, VMs, Container Apps) | Managed identity | The team role for the managed identity |
| GitHub Actions | OpenID Connect (OIDC) federation, no stored secret | A federated identity with the team role |

To request a role for an application, managed identity or GitHub workflow, contact the [AI Gateway support team](mailto:aigateway@umn.edu) with your team name and the identity's name and object or client ID. Never send secrets, certificates or keys.

See [How to Get a Token](/gateway/how-to-get-a-token) for step-by-step instructions and code.

## People

1. Install the [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli) and sign in with your University account:

    ```bash
    az login
    ```

2. Request a token for the gateway and send it as the bearer value:

    ```bash
    curl -sS https://api.aigateway.umn.edu/v1/chat/completions \
      -H "Authorization: Bearer $(az account get-access-token --scope api://aigw-gateway/.default --query accessToken -o tsv)" \
      -H "Content-Type: application/json" \
      -d '{"model":"gpt-5.4-nano","messages":[{"role":"user","content":"Hello"}]}'
    ```

You still need to be on the campus network or the University VPN.

## Applications Outside Azure (Client Credentials)

An application that runs outside Azure (for example on a departmental server) uses its own Entra ID application registration and the OAuth 2.0 client credentials flow:

- Use a **certificate** credential, not a client secret. Store the private key in your secret store, give the certificate an owner and an expiry, and renew it before it expires.
- Request a token for the scope `api://aigw-gateway/.default`.
- Ask the AI Gateway team to grant the application your team's role.

## Azure Workloads (Managed Identity)

Workloads that run in Azure use a managed identity, so there is no secret at all. The Azure SDK (`azure-identity`) gets the token for you. Ask the AI Gateway team to grant the managed identity your team's role.

Managed identity tokens can be cached by Azure for up to 24 hours, so a role change can take that long to reach a running workload.

## GitHub Actions (OIDC)

A workflow signs in to Azure with OpenID Connect through a federated credential on a user-assigned managed identity or application registration, then requests a gateway token. No secret is stored in GitHub. Scope the federated credential to one repository and environment (for example `repo:<org>/<repo>:environment:<environment>`).

## More Than One Team

If you hold roles for more than one team, choose the team for a request with the `x-litellm-team-id` header. The value must be one of your teams; otherwise the gateway returns 403.

## Transition Period: Keys Keep Working

Token sign-in is added alongside API keys. When it is turned on:

- Existing API keys keep working, with no change.
- You can switch to tokens at your own pace; a key and a token can be used side by side.
- Applications that cannot get tokens can keep using keys.
- Any later plan to stop issuing new personal keys will be announced in advance in the Change Log.

## Leaving a Team

When you are removed from your team's University (Grouper) group:

- The group change reaches Entra ID through the regular sync.
- Your next token no longer carries the team role, and the gateway returns **403**.
- The token you already have keeps working until it expires. In total, expect access to end within about one to two hours for people, and up to 24 hours for managed identities.
- API keys are not affected by group changes. If you leave a team, ask the team's owner or the AI Gateway team to block or delete the keys you created.

If access must stop immediately (for example a suspected compromise), the AI Gateway team can block the account in the gateway at once.

## Errors

| Error | Meaning | What to do |
|---|---|---|
| 401 | The token is expired, was issued for a different service, or comes from a non-University tenant | Request a new token with the gateway scope |
| 403 "No teams found in token" | Your token has no team role for the gateway | Check that you are in the team's group; wait for the sync after being added |
| 403 for a model | The model is not allowed for your team | Use a model in your team's list, or ask your team owner |
| 403 with `x-litellm-team-id` | The header names a team you do not hold | Use one of your teams |
| 403 from the network | You are off campus and not on the VPN | Connect to the University VPN |

## Data Classification and Health Care Component (BAA) Users

Token sign-in does not change what data the AI Gateway is approved for: public and Private-Restricted data. It is not approved for Private-Highly-Restricted data, including protected health information (PHI).

For people covered by the University's BAA (Health Care Component), approvals are paused. A process that combines token sign-in with a short-lived (for example daily) attestation is being designed and is pending review by the Health Information Privacy and Compliance Office (HIPCO). Token sign-in alone does not lift the pause.

## Administrators

Gateway administrators keep signing in to the [Gateway UI](https://api.aigateway.umn.edu/ui/) with University single sign-on. Tokens are used for API calls only.

## Keep Tokens Safe

- A token is a credential until it expires. Never paste it into a ticket, chat, email, log or repository.
- Request tokens when you need them instead of saving them to files or environment variables.
- Report a suspected misuse to University Information Security and the [AI Gateway support team](mailto:aigateway@umn.edu).
