# Entoto Park walk

Live 3D walking map of Entoto Park, Addis Ababa. Static site: no build step, no server, no tracking. GPS and compass are read in the browser and never leave the phone.

## Addis map (first part)

`addis/` finds minibus, bus and light rail trips across Addis Ababa. Lines, stops and streets come from
[AddisMapTransit GTFS](https://github.com/AddisMap/AddisMapTransit-gtfs), © OpenStreetMap contributors / AddisMapTransit.com,
under the [ODbL](https://opendatacommons.org/licenses/odbl/). The files in `addis/data/` are a repaired and packed version of that data, shared under the same licence.
Map drawing: MapLibre GL JS (BSD-3-Clause).
