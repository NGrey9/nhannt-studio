// Local MCP Tool Bridge & @tensorpass/aiconnect ToolSource implementation
// Connects the live Three.js AURA-H7 hardware viewport directly to <aiconnect-chat>.tools
// AND powers the interactive one-click Local MCP Tool Sandbox with JSON-RPC 2.0 trace frames.

export const ACTUATOR_BOM = Object.freeze([
  {
    partNumber: 'A7-FLG-01',
    name: 'ISO-9409-1-80 Base Flange',
    material: '7075-T6 CNC Billet Aluminum',
    massGrams: 640,
    tolerance: '±0.005 mm',
    subAssembly: 'base_flange',
  },
  {
    partNumber: 'A7-HSG-02',
    name: 'Harmonic Drive Outer Housing',
    material: 'Ti-6Al-4V / DLC / Anodized Cobalt Alloy',
    massGrams: 820,
    tolerance: '±0.008 mm',
    subAssembly: 'lower_housing',
  },
  {
    partNumber: 'A7-HRM-03',
    name: '100:1 Strain-Wave Gear & Flexspline',
    material: 'Vacuum-Hardened 4340 Chromoly Steel',
    massGrams: 590,
    tolerance: '< 1.0 arcmin backlash',
    subAssembly: 'harmonic_core',
  },
  {
    partNumber: 'A7-MTR-04',
    name: '18-Slot Frameless Torque Stator',
    material: 'OFHC Enameled Copper + NdFeB N52 Rotor',
    massGrams: 740,
    tolerance: '48V DC · 64 Nm Peak',
    subAssembly: 'harmonic_core',
  },
  {
    partNumber: 'A7-BRG-05',
    name: 'Crossed-Roller Bearing Ring (24-Ball)',
    material: 'AISI 52100 Chrome Bearing Steel',
    massGrams: 310,
    tolerance: 'ABEC-9 Preloaded',
    subAssembly: 'harmonic_core',
  },
  {
    partNumber: 'A7-YOK-06',
    name: 'Articulated Twin-Cheek Pitch Yoke',
    material: '5-Axis CNC Aerospace Structural Alloy',
    massGrams: 680,
    tolerance: '±0.010 mm',
    subAssembly: 'articulated_yoke',
  },
  {
    partNumber: 'A7-HED-07',
    name: 'Stereo RGB-D Vision Head Chassis',
    material: 'Machined Chassis + AR Sapphire Optics',
    massGrams: 520,
    tolerance: '120 Hz Global Shutter',
    subAssembly: 'head_chassis',
  },
  {
    partNumber: 'A7-LDR-08',
    name: '128-Ch Solid-State LiDAR Optical Crown',
    material: 'Borosilicate Dome + Au Polygonal Mirror',
    massGrams: 360,
    tolerance: '360° × 45° FoV · 905 nm',
    subAssembly: 'lidar_array',
  },
  {
    partNumber: 'A7-CAP-09',
    name: 'Thermal Crown & Optical Status Beacon',
    material: 'CNC Finned Cap + Acrylic Light Pipe',
    massGrams: 160,
    tolerance: 'IP67 Ingress Sealed',
    subAssembly: 'top_crown',
  },
]);

export const STUDIO_TOOL_DEFINITIONS = Object.freeze([
  {
    name: 'inspect_actuator_bom',
    title: 'Inspect Actuator BOM',
    description:
      'Returns the complete 9-part mechanical bill of materials (BOM), mass budget, tolerances, and live 3D viewport configuration of the AURA-H7 cobot actuator & LiDAR head.',
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        subsystem: {
          type: 'string',
          description: 'Optional filter substring (e.g. "harmonic", "lidar", "bearing", "flange").',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'set_assembly_exploded',
    title: 'Set Exploded Assembly',
    description:
      'Explodes or collapses the 9-layer AURA-H7 mechanical CAD assembly in the live 3D viewport and reveals technical exploded leader lines.',
    annotations: { idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        exploded: {
          type: 'boolean',
          description: 'True to animate into exploded BOM view, false to reassemble.',
        },
      },
      required: ['exploded'],
      additionalProperties: false,
    },
  },
  {
    name: 'set_studio_lighting',
    title: 'Set Studio Lighting',
    description:
      'Switches the 3D studio lighting rig and metrology floor atmosphere between "warm" (Studio Warm 3200K), "cleanroom" (Cleanroom 5600K), and "night" (Night Lab).',
    annotations: { idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        preset: {
          type: 'string',
          enum: ['warm', 'cleanroom', 'night'],
          description: 'Lighting preset name.',
        },
      },
      required: ['preset'],
      additionalProperties: false,
    },
  },
  {
    name: 'focus_camera',
    title: 'Focus 3D Camera',
    description:
      'Smoothly frames the Three.js OrbitControls camera onto a specific inspection preset: "hero", "actuator", "lidar", or "bom".',
    annotations: { idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        preset: {
          type: 'string',
          enum: ['hero', 'actuator', 'lidar', 'bom'],
          description: 'Target camera framing preset.',
        },
      },
      required: ['preset'],
      additionalProperties: false,
    },
  },
  {
    name: 'set_surface_finish',
    title: 'Set Chassis Finish',
    description:
      'Changes the anodized CNC metallic finish across the primary actuator housings: "titanium", "obsidian", or "cobalt".',
    annotations: { idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        finish: {
          type: 'string',
          enum: ['titanium', 'obsidian', 'cobalt'],
          description: 'Surface alloy finish.',
        },
      },
      required: ['finish'],
      additionalProperties: false,
    },
  },
  {
    name: 'set_xray_mode',
    title: 'Toggle X-Ray Cutaway',
    description:
      'Enables or disables holographic wireframe X-Ray cutaway mode to inspect internal strain-wave gearing, copper stator coils, and LiDAR mirror optics.',
    annotations: { idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        enabled: {
          type: 'boolean',
          description: 'True to enable X-Ray cutaway mode, false for solid PBR shading.',
        },
      },
      required: ['enabled'],
      additionalProperties: false,
    },
  },
]);

export function createStudioMcpBridge(sceneApi, { onRpcEvent, onStateChange } = {}) {
  let nextId = 1;

  function emit(direction, frame, meta = {}) {
    if (typeof onRpcEvent === 'function') {
      onRpcEvent({
        direction,
        timestamp: new Date().toISOString().slice(11, 23),
        frame,
        meta,
      });
    }
  }

  function emitBootHandshake() {
    const initId = nextId++;
    emit(
      'system',
      {
        jsonrpc: '2.0',
        id: initId,
        method: 'tools/list',
        result: {
          server: 'aura-h7-cad-bridge',
          protocolVersion: '2025-06-18',
          transport: 'aiconnect-elements/ToolSource (in-browser, $0 backend)',
          tools: STUDIO_TOOL_DEFINITIONS.map((t) => t.name),
        },
      },
      { kind: 'handshake' },
    );
  }

  async function listTools() {
    return STUDIO_TOOL_DEFINITIONS.map((tool) => ({ ...tool }));
  }

  async function callTool(name, rawArgs = {}, _options = {}) {
    const args = rawArgs && typeof rawArgs === 'object' ? rawArgs : {};
    const rpcId = nextId++;
    const started = performance.now();

    emit('call', {
      jsonrpc: '2.0',
      id: rpcId,
      method: 'tools/call',
      params: { name, arguments: args },
    });

    let payload;
    let isError = false;

    try {
      switch (name) {
        case 'inspect_actuator_bom': {
          const query = typeof args.subsystem === 'string' ? args.subsystem.trim().toLowerCase() : '';
          const parts = query
            ? ACTUATOR_BOM.filter(
                (p) =>
                  p.name.toLowerCase().includes(query) ||
                  p.partNumber.toLowerCase().includes(query) ||
                  p.material.toLowerCase().includes(query) ||
                  p.subAssembly.toLowerCase().includes(query),
              )
            : ACTUATOR_BOM;
          const totalMassGrams = parts.reduce((acc, p) => acc + p.massGrams, 0);
          sceneApi.pulseTelemetry('#38BDF8');
          const liveState = sceneApi.getState();
          payload = {
            unit: 'AURA-H7 Precision Harmonic Actuator + LiDAR Head',
            serialNumber: 'SN-2026-0458',
            gearRatio: '100:1 Strain-Wave',
            peakTorqueNm: 64,
            repeatabilityMm: 0.008,
            partCount: parts.length,
            totalMassKg: Number((totalMassGrams / 1000).toFixed(2)),
            liveViewport: liveState,
            parts,
          };
          break;
        }

        case 'set_assembly_exploded': {
          const exploded = Boolean(args.exploded);
          sceneApi.setExploded(exploded);
          sceneApi.pulseTelemetry('#F59E0B');
          if (typeof onStateChange === 'function') onStateChange(sceneApi.getState());
          payload = {
            status: 'ok',
            exploded,
            activeLayers: 9,
            cadGuideAxes: exploded ? 'visible' : 'hidden',
            liveViewport: sceneApi.getState(),
          };
          break;
        }

        case 'set_studio_lighting': {
          const preset = ['warm', 'cleanroom', 'night'].includes(args.preset) ? args.preset : 'warm';
          sceneApi.setLighting(preset);
          sceneApi.pulseTelemetry('#0AB9F7');
          if (typeof onStateChange === 'function') onStateChange(sceneApi.getState());
          payload = {
            status: 'ok',
            lightingPreset: preset,
            colorTempK: preset === 'warm' ? 3200 : preset === 'cleanroom' ? 5600 : 7200,
            liveViewport: sceneApi.getState(),
          };
          break;
        }

        case 'focus_camera': {
          const preset = ['hero', 'actuator', 'lidar', 'bom'].includes(args.preset) ? args.preset : 'hero';
          sceneApi.setCameraPreset(preset);
          sceneApi.pulseTelemetry('#38BDF8');
          if (typeof onStateChange === 'function') onStateChange(sceneApi.getState());
          payload = {
            status: 'ok',
            cameraPreset: preset,
            liveViewport: sceneApi.getState(),
          };
          break;
        }

        case 'set_surface_finish': {
          const finish = ['titanium', 'obsidian', 'cobalt'].includes(args.finish) ? args.finish : 'titanium';
          sceneApi.setFinish(finish);
          sceneApi.pulseTelemetry('#38BDF8');
          if (typeof onStateChange === 'function') onStateChange(sceneApi.getState());
          payload = {
            status: 'ok',
            surfaceFinish: finish,
            liveViewport: sceneApi.getState(),
          };
          break;
        }

        case 'set_xray_mode': {
          const enabled = Boolean(args.enabled);
          sceneApi.setXray(enabled);
          sceneApi.pulseTelemetry('#0AB9F7');
          if (typeof onStateChange === 'function') onStateChange(sceneApi.getState());
          payload = {
            status: 'ok',
            xrayCutaway: enabled,
            liveViewport: sceneApi.getState(),
          };
          break;
        }

        default: {
          isError = true;
          payload = {
            error: `Unknown tool "${name}". Available tools: ${STUDIO_TOOL_DEFINITIONS.map((t) => t.name).join(', ')}`,
          };
        }
      }
    } catch (err) {
      isError = true;
      payload = { error: err instanceof Error ? err.message : String(err) };
    }

    const latencyMs = Number(Math.max(0.4, performance.now() - started).toFixed(1));
    const serialized = JSON.stringify(payload, null, 2);

    emit('result', {
      jsonrpc: '2.0',
      id: rpcId,
      result: {
        content: [{ type: 'text', text: serialized }],
        isError,
        _meta: {
          latencyMs,
          fps: sceneApi.getFps(),
          bridge: 'aiconnect-elements/ToolSource',
        },
      },
    });

    return serialized;
  }

  return {
    listTools,
    callTool,
    emitBootHandshake,
  };
}
