# ▶️ TizenTube for Vega OS

An unofficial Vega OS wrapper for [TizenTube](https://github.com/reisxd/TizenTube) by [@reisxd](https://github.com/reisxd), bringing ad blocking and SponsorBlock to Fire TV sticks that run Vega OS.

## ✨ Features

- Ad blocking and SponsorBlock
- YouTube's TV interface with full animations
- TizenTube 1.15.2 built into the app

## 🔧 How it works

A WebView loads `youtube.com/tv`, identifies itself as Cobalt and injects the bundled TizenTube script. SponsorBlock requests are made by the app itself, because YouTube's security policy blocks them inside the page.

## 📥 Installation

1. Download the `armv7` `.vpkg` from the [latest release](https://github.com/marcosbombi/TizenTubeVega/releases/latest).
2. Open [Nuvio TV Installer](https://github.com/NuvioMedia/NuvioTVSmart-Installer/releases) (2.2.0 or later) and select **Vega OS**.
3. Choose the file and click **Install**. If Developer Mode is off, follow the prompts (needs a free Amazon developer account).

## ⚠️ Known issues

- On Vega 2.1, sideloaded apps may not show on the Home screen. Open them from **Settings > Applications > Manage Installed Applications**.
- Animations may disappear after switching YouTube accounts.
- The Gemini button is hidden by default. Turn it on in TizenTube Settings.

## 🏗️ Building

GitHub Actions builds on every push. Pushing a tag such as `v1.0.0` also creates a release.

## 🤖 AI disclaimer

Built with substantial help from AI tools (Claude, and Cline with NVIDIA NIM models). Tested on a small number of devices. Use at your own risk.

Not affiliated with or endorsed by YouTube, Google, Amazon or the TizenTube author.

## 📄 License

GPL-3.0
