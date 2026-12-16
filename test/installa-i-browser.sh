#!/usr/bin/env bash
# I browser delle prove (Chromium e WebKit), le librerie di sistema che
# vogliono e psql, su una macchina di GitHub (.github/workflows/prove.yml).
#
# Perché non basta `npx playwright install --with-deps`: i browser arrivano
# dal sito di Playwright, veloce, ma le loro librerie di sistema (139 MB,
# quasi tutte di WebKit) arrivano dal mirror di Ubuntu, e il 1° dicembre
# 2026 su una macchina andava a 91 kB/s: 25 minuti e mezzo di installazione,
# e la parte è stata fermata dal tempo massimo a metà delle prove. Per
# questo i pacchetti scaricati si tengono in ~/pacchetti-apt, che sta nella
# cache di GitHub: apt usa quelli che trova in /var/cache/apt/archives se la
# versione è quella giusta, e scarica solo quelli cambiati.
set -euo pipefail
CARTELLA="$HOME/pacchetti-apt"
mkdir -p "$CARTELLA"

# apt di solito tiene i pacchetti che scarica: qui lo si chiede, perché
# sono loro la cache (e docker-clean, dove c'è, li butterebbe)
echo 'APT::Keep-Downloaded-Packages "true";' | sudo tee /etc/apt/apt.conf.d/99-geppgo-tieni > /dev/null
sudo rm -f /etc/apt/apt.conf.d/docker-clean

# Il repository di Microsoft (sulle macchine di GitHub c'è per dotnet,
# PowerShell e simili) il 15 dicembre 2026 rispondeva 403 a una macchina:
# l'apt-get update di Playwright falliva, e con lui la parte intera, prima
# di qualunque prova. Qui non serve (i pacchetti delle prove vengono tutti
# da Ubuntu), quindi lo si mette da parte.
sudo mkdir -p /etc/apt/spenti
for f in $(grep -lsr 'packages.microsoft.com' /etc/apt/sources.list.d/ || true); do
  sudo mv "$f" /etc/apt/spenti/
  echo "repository messo da parte: $f"
done

prima=$(find "$CARTELLA" -maxdepth 1 -name '*.deb' | wc -l)
if [ "$prima" -gt 0 ]; then sudo cp "$CARTELLA"/*.deb /var/cache/apt/archives/; fi
echo "pacchetti dalla cache: $prima"

npx playwright install --with-deps chromium webkit
sudo apt-get install -y --no-install-recommends postgresql-client poppler-utils

# Nella cache vanno solo i pacchetti ancora buoni: autoclean toglie le
# versioni che il mirror non ha più, così la cartella non cresce a ogni
# aggiornamento di Ubuntu.
sudo apt-get autoclean -y > /dev/null
find "$CARTELLA" -maxdepth 1 -name '*.deb' -delete
find /var/cache/apt/archives -maxdepth 1 -name '*.deb' -exec cp {} "$CARTELLA"/ \;
echo "pacchetti per la cache: $(find "$CARTELLA" -maxdepth 1 -name '*.deb' | wc -l) ($(du -sh "$CARTELLA" | cut -f1))"
