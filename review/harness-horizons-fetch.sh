#!/bin/bash
# Fetch apparent geocentric ecliptic-of-date longitudes from JPL Horizons.
# $1 = Horizons COMMAND, $2 = output file, $3 = start, $4 = stop, $5 = step
set -u
API="https://ssd.jpl.nasa.gov/api/horizons.api"
timeout 240 curl -sS -G "$API" \
  --data-urlencode "format=text" \
  --data-urlencode "COMMAND=$1" \
  --data-urlencode "OBJ_DATA='YES'" \
  --data-urlencode "MAKE_EPHEM='YES'" \
  --data-urlencode "EPHEM_TYPE='OBSERVER'" \
  --data-urlencode "CENTER='500@399'" \
  --data-urlencode "START_TIME='$3'" \
  --data-urlencode "STOP_TIME='$4'" \
  --data-urlencode "STEP_SIZE='$5'" \
  --data-urlencode "QUANTITIES='31'" \
  --data-urlencode "ANG_FORMAT='DEG'" \
  --data-urlencode "CAL_TYPE='GREGORIAN'" \
  --data-urlencode "APPARENT='AIRLESS'" \
  --data-urlencode "TIME_DIGITS='SECONDS'" \
  > "$2" 2>&1
grep -c '' "$2" > /dev/null
if grep -q '\$\$SOE' "$2"; then
  echo "ok   $1  rows=$(sed -n '/\$\$SOE/,/\$\$EOE/p' "$2" | grep -c '^ [0-9b]')"
else
  echo "FAIL $1  $(grep -iE 'no ephemeris|cannot|error|not found' "$2" | head -1)"
fi
