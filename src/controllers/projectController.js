/**
 * HTTP layer: parse request, call service, send response.
 * Does not catch service errors; error middleware handles them.
 */

const projectService = require('../services/projectService');

function toResponse(project) {
  if (!project) return project;
  const { deletedAt, ...rest } = project;
  return rest;
}

async function create(req, res, next) {
  const project = await projectService.createProject(req.body);
  res.status(201).json(toResponse(project));
}

async function list(req, res, next) {
  const { status, search, sort } = req.query;
  const projects = await projectService.listProjects({ status, search, sort });
  res.json(projects.map(toResponse));
}

async function getById(req, res, next) {
  const project = await projectService.getProjectById(req.params.id);
  res.json(toResponse(project));
}

async function updateStatus(req, res, next) {
  const { status } = req.body;
  const project = await projectService.updateProjectStatus(req.params.id, status);
  res.json(toResponse(project));
}

async function remove(req, res, next) {
  const result = await projectService.deleteProject(req.params.id);
  res.status(200).json(result);
}

module.exports = {
  create,
  list,
  getById,
  updateStatus,
  remove,
};
