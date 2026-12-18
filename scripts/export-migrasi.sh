#!/usr/bin/env bash
set -euo pipefail

# Script untuk membuat file migrasi database PostgreSQL (output masuk ke migrasi-vps/ yang ter-ignore git)
mkdir -p migrasi-vps

if [ ! -f .env ]; then
  echo "File .env tidak ditemukan di direktori project."
  exit 1
fi

DB_URL=$(grep -E "^DATABASE_URL=" .env | head -n1 | cut -d= -f2- | sed -e "s/^\"//" -e "s/\"$//" -e "s/^'//" -e "s/'$//" -e "s/?schema=public//")

if [ -z "$DB_URL" ]; then
  echo "DATABASE_URL tidak ditemukan di .env."
  exit 1
fi

echo "Membuat dump database bersih ke migrasi-vps/simagang-clean.sql ..."
pg_dump "$DB_URL" --clean --if-exists --no-owner --no-privileges -f migrasi-vps/simagang-clean.sql

echo "Membuat dump schema-only ke migrasi-vps/simagang-schema-only.sql ..."
pg_dump "$DB_URL" --schema-only --clean --if-exists --no-owner --no-privileges -f migrasi-vps/simagang-schema-only.sql

ls -lh migrasi-vps/
echo "Selesai! Pindahkan file di folder migrasi-vps/ ke VPS baru menggunakan scp/rsync (jangan commit ke GitHub)."
