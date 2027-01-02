# Welcome to Bosque 🌳

Bosque is a custom app for a client who wants to keep track of plants in their land. This mobile app allows them to post new plants, and update their log history, description and images as and when needed. All plants will be made visible on an interactive map, which allows the client to better visualise the development of their plant growth within their land.

### **PLEASE NOTE: This project is currently a WIP.**

---

To get started, fork and clone the repo to you local device before following the below instructions:

## 1) Install dependencies

```bash
npm install
```

## 2) Run the app

```bash
npx expo start
```

Choose to run the app on:

- Android emulator
- iOS simulator
- Expo Go (physical device)
- Web (limited support)

## 3) Optional: make the desktop app (Mac)

```bash
npm run desktop
```

This puts the installer in `desktop/dist/`. Open the `.dmg` and drag Bosque to Applications.

The desktop app holds its own copy of the web version, so run this again and reinstall after changing the code. The code for the window itself is in `desktop/main.js`.

## 4) Optional: change the map markers

The 50 most common plants in Obejo, and 7 others grown there, each have their own marker in `assets/images/markers/`. They are drawn in Blender from the shapes in `scripts/markers/species.py`. To redraw one after changing it (or all of them, without a name):

```bash
blender -b --factory-startup -P scripts/markers/make_markers.py -- olea-europaea
```

The plants on the 3D land are made from the same shapes, so remake them too. They are in `assets/land/plants/`:

```bash
blender -b --factory-startup -P scripts/markers/make_models.py -- olea-europaea
```

`utils/plantMarker.ts` lists the species that can be chosen for a new plant, with the marker and the names of each. Plants saved before with a name that matches none get the green tree.

## 5) Optional: reset starter project

Restores the starter template and moves current app logic into `app-example/`:

```bash
npm run reset-project
```

More information to follow.
