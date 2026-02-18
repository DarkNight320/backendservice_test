/**
 * Project business logic: validation, state transitions, filtering, sorting.
 * No HTTP here; throws errors that controllers map to status codes.
 */

const projectStore = require('../store/projectStore');
const { apiError, HTTP } = require('../utils/errors');

const TRANSITIONS = {
  active: ['on_hold', 'completed'],
  on_hold: ['active', 'completed'],
  completed: [],
};

function validateCreate(body) {
  const { name, clientName, status, startDate, endDate } = body ?? {};
  if (!name || typeof name !== 'string' || name.trim() === '') {
    throw apiError('name is required and must be a non-empty string', HTTP.BAD_REQUEST);
  }
  if (!clientName || typeof clientName !== 'string' || clientName.trim() === '') {
    throw apiError('clientName is required and must be a non-empty string', HTTP.BAD_REQUEST);
  }
  const finalStatus = (status && String(status).toLowerCase()) || 'active';
  if (!projectStore.isValidStatus(finalStatus)) {
    throw apiError(
      `Invalid status. Allowed: ${projectStore.VALID_STATUSES.join(', ')}`,
      HTTP.BAD_REQUEST
    );
  }
  if (!startDate || typeof startDate !== 'string') {
    throw apiError('startDate is required (ISO date string)', HTTP.BAD_REQUEST);
  }
  const start = new Date(startDate);
  if (Number.isNaN(start.getTime())) {
    throw apiError('startDate must be a valid ISO date', HTTP.BAD_REQUEST);
  }
  let end = null;
  if (endDate != null && endDate !== '') {
    end = new Date(endDate);
    if (Number.isNaN(end.getTime())) {
      throw apiError('endDate must be a valid ISO date', HTTP.BAD_REQUEST);
    }
    if (end < start) {
      throw apiError('endDate cannot be before startDate', HTTP.BAD_REQUEST);
    }
  }
  return {
    name: name.trim(),
    clientName: clientName.trim(),
    status: finalStatus,
    startDate: start.toISOString().split('T')[0],
    endDate: end ? end.toISOString().split('T')[0] : null,
  };
}

async function createProject(body) {
  const data = validateCreate(body);
  return projectStore.createProject(data);
}

async function listProjects(query = {}) {
  let list = projectStore.findAll();
  const { status, search, sort } = query;

  if (status != null && String(status).trim() !== '') {
    const s = String(status).toLowerCase();
    if (!projectStore.isValidStatus(s)) {
      throw apiError(
        `Invalid status filter. Allowed: ${projectStore.VALID_STATUSES.join(', ')}`,
        HTTP.BAD_REQUEST
      );
    }
    list = list.filter((p) => p.status === s);
  }

  if (search != null && String(search).trim() !== '') {
    const term = String(search).toLowerCase().trim();
    list = list.filter(
      (p) =>
        (p.name && p.name.toLowerCase().includes(term)) ||
        (p.clientName && p.clientName.toLowerCase().includes(term))
    );
  }

  const sortKey = sort === 'startDate' ? 'startDate' : 'createdAt';
  list.sort((a, b) => {
    const aVal = a[sortKey] || '';
    const bVal = b[sortKey] || '';
    return aVal.localeCompare(bVal, undefined, { numeric: true });
  });

  return list;
}

async function getProjectById(id) {
  const project = projectStore.findById(id);
  if (!project) {
    throw apiError('Project not found', HTTP.NOT_FOUND);
  }
  return project;
}

function validateStatusTransition(currentStatus, newStatus) {
  const allowed = TRANSITIONS[currentStatus];
  if (!allowed || !allowed.includes(newStatus)) {
    const allowedStr = allowed && allowed.length ? allowed.join(' or ') : 'none';
    throw apiError(
      `Invalid transition: from "${currentStatus}" only ${allowedStr} is allowed`,
      HTTP.UNPROCESSABLE_ENTITY
    );
  }
}

async function updateProjectStatus(id, newStatus) {
  if (!projectStore.isValidStatus(newStatus)) {
    throw apiError(
      `Invalid status. Allowed: ${projectStore.VALID_STATUSES.join(', ')}`,
      HTTP.BAD_REQUEST
    );
  }
  const project = projectStore.findById(id);
  if (!project) {
    throw apiError('Project not found', HTTP.NOT_FOUND);
  }
  validateStatusTransition(project.status, newStatus);
  return projectStore.updateProject(id, { status: newStatus });
}

async function deleteProject(id) {
  const project = projectStore.findById(id);
  if (!project) {
    throw apiError('Project not found', HTTP.NOT_FOUND);
  }
  projectStore.softDelete(id);
  return { deleted: true, id };
}

module.exports = {
  createProject,
  listProjects,
  getProjectById,
  updateProjectStatus,
  deleteProject,
};
