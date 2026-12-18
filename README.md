# GazeStation

A system lowering the barrier of entry to building high-level eye-tracking studies for researchers, giving them the tools they need to turn ideas for studies into working, deployable, and scalable applications. 

## Features
- Dynamic, moving AOI tooling visually
- Real-time experiment preview/validation
- Configuration recalibration plugins
- Webcam experimental error simulation
- 1:1 correspondence to JavaScript through extendable plugin system

## Running

```
npm run install
npm run serve
```
Optional AI codegen server:

```
cd gazestation_api_endpoint
npm install
npm start
```

Create a `.env` file in each folder:

```
# gazestation_api_endpoint/.env
ANTHROPIC_API_KEY=your-key
ALLOWED_ORIGINS=http://localhost:8080

# .env (editor)
API_ENDPOINT=http://localhost:3001
```