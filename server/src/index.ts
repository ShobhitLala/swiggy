import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import {
  withMcpActivityLogging,
  type DineoutGateway,
} from './gateway/DineoutGateway.js';
import { LiveDineoutGateway } from './gateway/LiveDineoutGateway.js';
import { SimulatedDineoutGateway } from './gateway/SimulatedDineoutGateway.js';
import { createApiRouter } from './routes/api.js';
import { LlmService } from './services/LlmService.js';
import { SquadStore } from './store/SquadStore.js';

const PORT = Number(process.env.PORT || 4000);
const DINEOUT_MODE =
  process.env.DINEOUT_MODE === 'live' ? 'live' : 'simulated';
const SWIGGY_MCP_URL =
  process.env.SWIGGY_MCP_URL || 'https://mcp.swiggy.com/dineout';
const SWIGGY_MCP_ACCESS_TOKEN = process.env.SWIGGY_MCP_ACCESS_TOKEN || '';
const QUIETER_DAYS = (process.env.QUIETER_DAYS || 'Mon,Tue,Wed,Thu')
  .split(',')
  .map((d) => d.trim())
  .filter(Boolean);
const QUIETER_BEFORE_HOUR_IST = Number(
  process.env.QUIETER_BEFORE_HOUR_IST || 19
);

const store = new SquadStore();
const rawGateway: DineoutGateway =
  DINEOUT_MODE === 'live'
    ? new LiveDineoutGateway(SWIGGY_MCP_URL, SWIGGY_MCP_ACCESS_TOKEN)
    : new SimulatedDineoutGateway();

const gateway = withMcpActivityLogging(rawGateway, (entry) => {
  store.recordMcpActivity(entry);
});

const llmService = new LlmService(
  process.env.OPENAI_API_KEY,
  process.env.OPENAI_MODEL || 'gpt-4o-mini'
);

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (_req, res) => {
  res.json({
    name: 'Dineout Squad Concierge API',
    ok: true,
    health: '/api/health',
    frontend: 'http://localhost:5173',
  });
});

app.use(
  '/api',
  createApiRouter({
    store,
    gateway,
    llmService,
    quieterDays: QUIETER_DAYS,
    quieterBeforeHourIst: QUIETER_BEFORE_HOUR_IST,
  })
);

app.listen(PORT, () => {
  console.log(
    `[squad-concierge-server] listening on http://localhost:${PORT} (DINEOUT_MODE=${DINEOUT_MODE})`
  );
});
