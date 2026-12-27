#!/bin/sh
set -eu
size=${1:-6144}
temp=$(mktemp -d)
clang++ -O3 -std=c++17 -pthread -ffast-math art/clouds.cpp -o "$temp/clouds"
"$temp/clouds" "$size" | ffmpeg -hide_banner -loglevel error -y -f rawvideo -pix_fmt rgba -s "${size}x$((size/8))" -i - -frames:v 1 -pix_fmt ya8 -compression_level 8 art/clouds.png
