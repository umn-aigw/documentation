# Coding Tools Integration

You can connect to AI Gateway keys to OpenAI-compatible SDKs and coding assistants.

## Prerequisites

- An active AI Gateway account and team (see [Getting Started](/gateway/getting-started)).
- Network access on campus or via the UMN VPN.
- [OpenCode](https://opencode.ai/) installed on your machine.

## Compatible Patterns

Most tools that support custom OpenAI endpoints can work with the gateway.

Common examples:

- [OpenAI SDKs](https://developers.openai.com/api/docs/libraries)
- CLI tools with OpenAI-compatible configuration
- Coding assistants that allow custom base URLs and keys

## GitHub Copilot at UMN

For many UMN users, [GitHub Copilot](https://github-docs.devex.oit.umn.edu/github-copilot/) is a preferred coding assistant because of pooled licensing and broad model access.

Gateway usage remains a strong option when you need direct API control, custom integration flows, or specialized provider/model behavior.

## OpenCode

[OpenCode](https://opencode.ai/) is an open-source AI coding agent available as a desktop application, terminal UI (CLI), and IDE extension. Because the UMN AI Gateway runs on LiteLLM, you can connect OpenCode directly using its built-in **LiteLLM** provider.

### 1. Create an AI Gateway API Key

1. Sign in to the [AI Gateway UI](https://api.aigateway.umn.edu/ui/) and open **Virtual Keys**.
2. Select **Create New Key**.
3. Under **Key Ownership**, choose your **Team**.
4. Under **Key Details**, enter a descriptive **Key Name** (for example, `opencode`), leave **Models** empty to allow access to all models enabled for your team (or select specific models), and keep **Key Type** set to **AI APIs**.
5. Click **Create Key** and copy the generated key immediately.

For full instructions, budget controls, and secure key handling practices, see [Create a New Key](/gateway/using-api-keys#create-a-new-key).

> [!WARNING]
> You will not be able to view the full key value again after creation.

### 2. Connect LiteLLM provider

#### Desktop App

1. Open **Settings** in OpenCode and select **Providers** in the left sidebar.
2. Click **Show more providers** to open the **Integrations** dialog, search for `LiteLLM`, and select **LiteLLM**.

   ![Searching for LiteLLM in OpenCode Providers settings](/images/opencode/opencode-settings-providers.png)

3. Enter the UMN AI Gateway endpoint as the **LiteLLM proxy URL** and click **Continue**:

   ```text
   https://api.aigateway.umn.edu/
   ```

   ![Entering https://api.aigateway.umn.edu/ as the LiteLLM proxy URL in OpenCode](/images/opencode/opencode-settings-url.png)

4. When prompted, paste the API key you created in Step 1 and finish connecting the provider.
5. Open the model picker (or **Models** in Settings) and select an available model from the LiteLLM provider to start a session.

#### CLI / Terminal

If you are using the OpenCode CLI/Terminal:

1. Run `/connect` to open the integration picker.

   ![Running /connect in OpenCode CLI](/images/opencode/opencode-cli-connect.png)

2. Search for `litellm`, select **LiteLLM**, and then choose **LiteLLM API key**.

   ![Searching for and selecting LiteLLM in OpenCode CLI](/images/opencode/opencode-cli-litellm.png)

3. Enter `https://api.aigateway.umn.edu` when prompted for the **LiteLLM proxy URL** and select **Submit**.

   ![Entering the LiteLLM proxy URL in OpenCode CLI](/images/opencode/opencode-cli-url.png)

4. Paste your API key when prompted for **LiteLLM API key** and select **Submit**.

   ![Entering the LiteLLM API key in OpenCode CLI](/images/opencode/opencode-cli-apikey.png)

5. Run `/models` to select a model from the AI Gateway.

   ![Selecting a LiteLLM model with /models in OpenCode CLI](/images/opencode/opencode-cli-models.png)

#### Optional: Pre-configure the Proxy URL

You can also set the UMN AI Gateway URL in your global OpenCode config (`~/.config/opencode/opencode.json`) or a project-level `opencode.json`:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "providers": {
    "litellm": {
      "settings": {
        "baseURL": "https://api.aigateway.umn.edu"
      }
    }
  }
}
```

### Troubleshooting

- Confirm you are on the campus network or connected to the UMN VPN before connecting or sending requests.
- Check [Models, Pricing, and Limits](/gateway/models-and-costs) to verify which models are available on the gateway.
- See [Common Troubleshooting](/gateway/using-api-keys#common-troubleshooting) for `401`, `403`, and `429` API error codes.

### Changing Models

You can switch between any AI Gateway models enabled for your key at any time:

- **Desktop App:** Click the current model selector in the prompt bar (for example, `LiteLLM / Gemini 4 Neon Medium`), search or pick another model under **LiteLLM**, and optionally adjust the reasoning effort (**Low**, **Medium**, **High**, **XHigh**) at the bottom of the menu.

  ![Selecting a LiteLLM model and reasoning effort in OpenCode](/images/opencode/opencode-model-picker.png)

- **CLI / Terminal:** Run `/models` to search and switch to another model from your connected LiteLLM provider.

## LiteLLM Tooling Guides

LiteLLM publishes integration guides for AI tools and frameworks:

- [LiteLLM AI tool integration docs](https://docs.litellm.ai/docs/ai_tools)
