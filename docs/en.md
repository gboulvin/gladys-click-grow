# Click & Grow

Monitor your Click & Grow smart gardens from Gladys: water level and grow light.

## Installation

In Gladys, open **Integrations**, then the external integrations store, search for **Click & Grow** and click **Install**. Wait for the container to start.

## Configuration

Open the **Configuration** tab and enter the email and password of your Click & Grow account. Optional: the refresh interval (60 s minimum, 300 s by default) and the low water threshold (20 % by default). Save, then use **Test the connection**. The integration only talks to the Click & Grow cloud (no local connection).

## Usage

Each garden of the account shows up as a device with two features: **Water level** (%) and **Grow light** (on/off, read only). Add them to your dashboards and scenes.

## Scenes and dashboards

Triggers: **Water is low** (the level fell to the threshold) and **Water refilled** (it rose back above), with the garden name and level as variables. Action: **Refresh the gardens**, with the outputs _gardens_ and _low_water_. Widget: **Gardens**, showing the water gauge and light of up to 3 gardens, with a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-click-grow/issues).
