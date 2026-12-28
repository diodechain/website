const Fleetlist = {
    "0x5c6ED819886b77017baAf81ef0E7abEAcb17bD1D": {
        "name": "Developer Fleet",
        "icon": "img/cli.png"
    },
    "0x136f171cECfe637Db1B6492df6c79b9f09611577": {
        "name": "Diode Collab",
        "icon": "img/collab.png"
    }
}

function getFleet(address) {
    if (Fleetlist[address]) {
        return Fleetlist[address];
    }
    const lower = typeof address === "string" ? address.toLowerCase() : "";
    const matchKey = Object.keys(Fleetlist).find((k) => k.toLowerCase() === lower);
    if (matchKey) {
        return Fleetlist[matchKey];
    }
    return {
        "name": address,
        "icon": null
    };
}