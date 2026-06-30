# Scripts Overview

## Current State

The `scripts/` directory contains platform-specific start and stop helpers for the local Docker Compose setup.

## Scripts

- `start.sh` starts the Docker Compose stack on macOS and Linux.
- `stop.sh` stops the Docker Compose stack on macOS and Linux.
- `start.ps1` starts the Docker Compose stack on Windows PowerShell.
- `stop.ps1` stops the Docker Compose stack on Windows PowerShell.

## Notes

- All scripts assume they are run from inside the repository checkout.
- The scripts target the root `compose.yml` file.
- Future phases may expand the scripts to manage additional services, but they should stay simple.
