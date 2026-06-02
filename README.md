# LAN Drop

LAN Drop is a small browser-based file transfer tool for devices on the same Wi-Fi. Start it on one computer, scan or open the LAN address on a phone or another computer, then upload or download files directly inside the local network.

It is useful when chat apps compress files, block large transfers, require login, or depend on the public internet.

## Features

- No client app: any modern browser can upload and download.
- LAN-only workflow: files move between devices on the same network.
- QR-friendly startup: the server prints a scannable local address.
- Large-file oriented: default upload limit is 8 GB.
- Local storage: received files are written to `received/` by default.
- Basic filename hardening against path traversal and unsafe names.

## Quick Start

```bash
npm install
npm start
```

Open the local address printed in the terminal. On a phone, scan the QR code shown after startup.

## Phone Cannot Open the Address

Use the address marked as `Recommended phone address` first. On Windows, LAN Drop filters out common virtual adapters such as WSL, VMware, VirtualBox, and Docker, because phones usually cannot reach those addresses.

If the phone still cannot open the page:

1. Make sure the phone and computer are on the same Wi-Fi or hotspot.
2. Check that the phone is opening the Wi-Fi address, not a virtual adapter address.
3. Allow Node.js or TCP port `4545` through Windows Firewall.
4. If the Wi-Fi is marked as a public network, switch it to a private/trusted network when you control that network.
5. Some school, hotel, company, and guest Wi-Fi networks enable client isolation. In that case devices on the same Wi-Fi still cannot connect to each other.

PowerShell firewall rule example, run as administrator:

```powershell
New-NetFirewallRule -DisplayName "LAN Drop 4545" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 4545 -Profile Private,Public
```

## Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `4545` | HTTP port for the LAN server. |
| `HOST` | `0.0.0.0` | Network interface to bind. |
| `LAN_DROP_DIR` | `./received` | Directory for uploaded files. |
| `MAX_FILE_SIZE` | `8589934592` | Upload size limit in bytes. |

Example:

```bash
PORT=8080 LAN_DROP_DIR=D:\Downloads\LANDrop npm start
```

On PowerShell:

```powershell
$env:PORT="8080"; $env:LAN_DROP_DIR="D:\Downloads\LANDrop"; npm start
```

## Security Notes

LAN Drop is intentionally simple. It is designed for trusted home, office, classroom, or event Wi-Fi networks.

- Do not expose it to the public internet.
- Anyone who can reach the LAN address can upload files.
- Use a private Wi-Fi network or stop the server when the transfer is done.
- Future releases may add one-time room codes, expiring links, and optional upload approval.

## Roadmap

- `0.2`: one-time pairing code and upload approval mode.
- `0.3`: resumable uploads for unstable Wi-Fi.
- `0.4`: desktop tray launcher and auto-open browser option.
- `1.0`: stable CLI, documented API, signed release archives.

## Maintainer Practice

This repository is maintained as a real utility project:

- Issues are triaged with labels such as `bug`, `enhancement`, `security`, and `docs`.
- Pull requests should include testing notes and screenshots for UI changes.
- Releases follow semantic versioning.
- Core maintainers are responsible for reviewing security-sensitive networking and file-system changes.

## Development

```bash
npm test
npm run dev
```

## License

MIT
