# How to Get a Token (Coming Soon)

> [!IMPORTANT]
> **Not yet enabled.** Token sign-in to the AI Gateway is planned and is not available yet. Until it is announced in the [Change Log](/gateway/changelog), use an API key ([API Keys and Access](/gateway/using-api-keys)). The scope `api://aigw-gateway/.default` and other values below will be confirmed at launch.

**Audience:** Developers and researchers who call the AI Gateway API. **Summary:** How to get a short-lived Entra ID access token for the AI Gateway as a person, an application, an Azure workload or a GitHub Actions workflow, and how to use it.

For background (what changes, the transition period, leaving a team, data classification), see [Sign In With Entra ID](/gateway/keyless-access).

## Before You Start

- You are a member of an AI Gateway team (through its University group), or your application, managed identity or workflow has been granted your team's role by the AI Gateway team.
- You are on the campus network or the University VPN. Workloads must run where the gateway is reachable.
- You know the model name you want to call ([Models, Pricing, and Limits](/gateway/models-and-costs)).

Every option below requests a token for the same scope:

```text
api://aigw-gateway/.default
```

Send the token exactly where you would send an API key: `Authorization: Bearer <token>`.

## Option 1: As Yourself (Azure CLI)

1. Install the [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli).
2. Sign in with your University account:

    ```bash
    az login
    ```

3. Call the gateway with a fresh token:

    ```bash
    curl -sS https://api.aigateway.umn.edu/v1/chat/completions \
      -H "Authorization: Bearer $(az account get-access-token --scope api://aigw-gateway/.default --query accessToken -o tsv)" \
      -H "Content-Type: application/json" \
      -d '{"model":"gpt-5.4-nano","messages":[{"role":"user","content":"Hello"}]}'
    ```

In Python, with the `azure-identity` and `openai` packages:

```python
from azure.identity import AzureCliCredential
from openai import OpenAI

SCOPE = "api://aigw-gateway/.default"
credential = AzureCliCredential()

client = OpenAI(
    api_key=credential.get_token(SCOPE).token,
    base_url="https://api.aigateway.umn.edu",
)

response = client.chat.completions.create(
    model="gpt-5.4-nano",
    messages=[{"role": "user", "content": "Write a short welcome message for new students."}],
)
print(response.choices[0].message.content)
```

Tokens last about 60 to 90 minutes. For a long-running job, get a new token before each batch of requests, for example `client.with_options(api_key=credential.get_token(SCOPE).token)`. `azure-identity` caches the token and renews it only when needed.

## Option 2: An Application Outside Azure (Client Credentials)

1. Register an application in Entra ID (or ask your unit's IT staff) and add a **certificate** credential. Do not use a client secret.
2. Send the AI Gateway team your team name and the application's client ID, and ask for your team's role.
3. Get a token with the client credentials flow:

```python
from azure.identity import CertificateCredential

credential = CertificateCredential(
    tenant_id="<University tenant ID>",
    client_id="<your application's client ID>",
    certificate_path="/path/to/certificate.pem",  # private key from your secret store
)
token = credential.get_token("api://aigw-gateway/.default").token
```

Use `token` as the API key, as in Option 1. Keep the certificate's private key in your secret store and renew the certificate before it expires.

## Option 3: An Azure Workload (Managed Identity)

1. Turn on a managed identity for your App Service, Function App, VM or container app (a user-assigned identity is easiest to manage).
2. Send the AI Gateway team your team name and the identity's client ID, and ask for your team's role.
3. In your code:

```python
from azure.identity import ManagedIdentityCredential

credential = ManagedIdentityCredential(client_id="<user-assigned identity client ID>")
token = credential.get_token("api://aigw-gateway/.default").token
```

No secret is involved. Azure may cache managed identity tokens for up to 24 hours, so a role change can take that long to apply.

## Option 4: GitHub Actions (OIDC)

1. Create a user-assigned managed identity (or application registration) with a federated credential for your repository and environment, for example subject `repo:<org>/<repo>:environment:<environment>`.
2. Send the AI Gateway team your team name and the identity's client ID, and ask for your team's role.
3. Use a runner that can reach the gateway. GitHub-hosted runners are not on the campus network, so the gateway rejects them with 403.
4. In the workflow:

```yaml
permissions:
  id-token: write
  contents: read

jobs:
  call-gateway:
    runs-on: <runner that can reach the gateway>
    environment: <environment>
    steps:
      - uses: azure/login@v2
        with:
          client-id: ${{ vars.AIGW_CLIENT_ID }}
          tenant-id: ${{ vars.AZURE_TENANT_ID }}
          allow-no-subscriptions: true

      - name: Call the gateway
        run: |
          TOKEN="$(az account get-access-token --scope api://aigw-gateway/.default --query accessToken -o tsv)"
          echo "::add-mask::$TOKEN"
          curl -sS https://api.aigateway.umn.edu/v1/models -H "Authorization: Bearer $TOKEN"
```

No secret is stored in GitHub. The client ID and tenant ID are identifiers, not secrets.

## Choose a Team

If you hold roles for more than one team, add the header `x-litellm-team-id: <team ID>` to choose the team that is billed for the request.

## Check What the Gateway Will See

To confirm your token carries the right team role without printing the token, decode its claims locally:

```bash
az account get-access-token --scope api://aigw-gateway/.default --query accessToken -o tsv \
  | python3 -c 'import sys,json,base64; p=sys.stdin.read().split(".")[1]; c=json.loads(base64.urlsafe_b64decode(p+"="*(-len(p)%4))); print(json.dumps({k:c.get(k) for k in ("aud","oid","roles","exp")}, indent=2))'
```

`roles` should list your team. If it is empty, you are not yet in the team's group or the sync has not run.

## Troubleshooting

| Symptom | Check |
|---|---|
| 401 | The token expired or was requested for another scope. Request a new token with `api://aigw-gateway/.default`. |
| 403 "No teams found in token" | You have no team role. Confirm your group membership with your team owner; new members can take up to about 40 minutes to sync. |
| 403 for a model | The model is not in your team's list. |
| 403 on every request | You are off the campus network or VPN (or using a GitHub-hosted runner). |
| `az login` asks for consent | Contact the [AI Gateway support team](mailto:aigateway@umn.edu); the Azure CLI should already be approved for the gateway. |

## Rules

- Never paste a token, certificate or key into email, tickets, chat, logs or code repositories.
- Request tokens when you need them instead of storing them.
- If you think a token or credential was exposed, report it to [University Information Security](https://it.umn.edu/about-us/report-information-security-issues) and the [AI Gateway support team](mailto:aigateway@umn.edu).

## Get Help

Contact the [AI Gateway support team](mailto:aigateway@umn.edu) or Technology Help. Include your team name, the option you are using, the error code and message, and the time. Do not include the token.
