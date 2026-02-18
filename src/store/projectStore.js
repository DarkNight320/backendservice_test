/**
 * In-memory project store.
 * Structured as if persistence existed: single source of truth, no global mutation chaos.
 * Soft-deleted projects are kept with deletedAt set and excluded from normal reads.
 */

const { v4: uuidv4 } = require('uuid');

const VALID_STATUSES = new Set(['active', 'on_hold', 'completed']);

// In-memory map: id -> project (including soft-deleted; filtered at read time)
const projects = new Map();

function createProject(data) {
  const id = uuidv4();
  const now = new Date().toISOString();
  const project = {
    id,
    name: data.name,
    clientName: data.clientName,
    status: data.status,
    startDate: data.startDate,
    endDate: data.endDate ?? null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
  projects.set(id, project);
  return project;
}

function findAll(includeDeleted = false) {
  const list = Array.from(projects.values());
  if (includeDeleted) return list;
  return list.filter((p) => p.deletedAt === null);
}

function findById(id, includeDeleted = false) {
  const project = projects.get(id);
  if (!project) return null;
  if (!includeDeleted && project.deletedAt !== null) return null;
  return project;
}

function updateProject(id, updates) {
  const project = projects.get(id);
  if (!project) return null;
  const updated = { ...project, ...updates, updatedAt: new Date().toISOString() };
  projects.set(id, updated);
  return updated;
}

function softDelete(id) {
  const project = projects.get(id);
  if (!project) return null;
  const updated = {
    ...project,
    deletedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  projects.set(id, updated);
  return updated;
}

function isValidStatus(status) {
  return typeof status === 'string' && VALID_STATUSES.has(status);
}

module.exports = {
  createProject,
  findAll,
  findById,
  updateProject,
  softDelete,
  isValidStatus,
  VALID_STATUSES: Array.from(VALID_STATUSES),
};
