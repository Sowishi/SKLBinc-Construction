import React, { useState } from 'react'
import { Button, Card, Badge, Table, Modal, TextInput, Textarea, Select } from "flowbite-react";
import { ArrowLeft, Plus, Edit, Trash2, Eye, Calendar, Users, DollarSign, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const [showAddProject, setShowAddProject] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  // Sample data for construction projects
  const [projects] = useState([
    {
      id: 1,
      name: "Downtown Office Complex",
      status: "In Progress",
      progress: 65,
      budget: 2500000,
      spent: 1625000,
      startDate: "2024-01-15",
      endDate: "2024-08-30",
      manager: "John Smith",
      location: "123 Main St, Downtown",
      priority: "High"
    },
    {
      id: 2,
      name: "Residential Tower A",
      status: "Planning",
      progress: 15,
      budget: 1800000,
      spent: 270000,
      startDate: "2024-03-01",
      endDate: "2024-12-15",
      manager: "Sarah Johnson",
      location: "456 Oak Ave, Midtown",
      priority: "Medium"
    },
    {
      id: 3,
      name: "Shopping Mall Renovation",
      status: "Completed",
      progress: 100,
      budget: 1200000,
      spent: 1180000,
      startDate: "2023-09-01",
      endDate: "2024-02-28",
      manager: "Mike Davis",
      location: "789 Commerce Blvd, Uptown",
      priority: "Low"
    },
    {
      id: 4,
      name: "Industrial Warehouse",
      status: "On Hold",
      progress: 30,
      budget: 3200000,
      spent: 960000,
      startDate: "2023-11-01",
      endDate: "2024-10-31",
      manager: "Lisa Wilson",
      location: "321 Industrial Park, Suburbs",
      priority: "High"
    }
  ]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'green';
      case 'In Progress': return 'blue';
      case 'Planning': return 'yellow';
      case 'On Hold': return 'red';
      default: return 'gray';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'red';
      case 'Medium': return 'yellow';
      case 'Low': return 'green';
      default: return 'gray';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const totalBudget = projects.reduce((sum, project) => sum + project.budget, 0);
  const totalSpent = projects.reduce((sum, project) => sum + project.spent, 0);
  const activeProjects = projects.filter(p => p.status === 'In Progress').length;
  const completedProjects = projects.filter(p => p.status === 'Completed').length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-yellow-600 shadow-lg">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link to="/">
              <Button
                color="light"
                className="text-white hover:bg-yellow-700"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Landing
              </Button>
            </Link>
            <h1 className="text-2xl font-bold text-white">SKLBinc Admin Dashboard</h1>
          </div>
          <Button
            onClick={() => setShowAddProject(true)}
            className="bg-white text-yellow-600 hover:bg-yellow-50"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Project
          </Button>
        </div>
      </div>

      <div className="p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white shadow-lg">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Projects</p>
                <p className="text-2xl font-bold text-gray-900">{activeProjects}</p>
              </div>
            </div>
          </Card>

          <Card className="bg-white shadow-lg">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{completedProjects}</p>
              </div>
            </div>
          </Card>

          <Card className="bg-white shadow-lg">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-full">
                <DollarSign className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Budget</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalBudget)}</p>
              </div>
            </div>
          </Card>

          <Card className="bg-white shadow-lg">
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-full">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Spent</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalSpent)}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Projects Table */}
        <Card className="shadow-lg">
          <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Construction Projects</h2>
            <div className="overflow-x-auto">
              <Table hoverable>
                <Table.Head>
                  <Table.HeadCell>Project Name</Table.HeadCell>
                  <Table.HeadCell>Status</Table.HeadCell>
                  <Table.HeadCell>Progress</Table.HeadCell>
                  <Table.HeadCell>Budget</Table.HeadCell>
                  <Table.HeadCell>Manager</Table.HeadCell>
                  <Table.HeadCell>Priority</Table.HeadCell>
                  <Table.HeadCell>Actions</Table.HeadCell>
                </Table.Head>
                <Table.Body className="divide-y">
                  {projects.map((project) => (
                    <Table.Row key={project.id} className="bg-white">
                      <Table.Cell className="whitespace-nowrap font-medium text-gray-900">
                        {project.name}
                      </Table.Cell>
                      <Table.Cell>
                        <Badge color={getStatusColor(project.status)}>
                          {project.status}
                        </Badge>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="flex items-center">
                          <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2">
                            <div 
                              className="bg-yellow-600 h-2.5 rounded-full" 
                              style={{ width: `${project.progress}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600">{project.progress}%</span>
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div>
                          <div className="font-medium">{formatCurrency(project.budget)}</div>
                          <div className="text-sm text-gray-500">Spent: {formatCurrency(project.spent)}</div>
                        </div>
                      </Table.Cell>
                      <Table.Cell className="text-gray-900">{project.manager}</Table.Cell>
                      <Table.Cell>
                        <Badge color={getPriorityColor(project.priority)}>
                          {project.priority}
                        </Badge>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="flex space-x-2">
                          <Button size="sm" color="light" className="text-blue-600 hover:bg-blue-50">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button size="sm" color="light" className="text-yellow-600 hover:bg-yellow-50">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button size="sm" color="light" className="text-red-600 hover:bg-red-50">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table>
            </div>
          </div>
        </Card>
      </div>

      {/* Add Project Modal */}
      <Modal show={showAddProject} onClose={() => setShowAddProject(false)}>
        <Modal.Header>Add New Project</Modal.Header>
        <Modal.Body>
          <div className="space-y-4">
            <div>
              <TextInput
                id="projectName"
                placeholder="Project Name"
                required
              />
            </div>
            <div>
              <TextInput
                id="budget"
                placeholder="Budget"
                type="number"
                required
              />
            </div>
            <div>
              <TextInput
                id="manager"
                placeholder="Project Manager"
                required
              />
            </div>
            <div>
              <TextInput
                id="location"
                placeholder="Location"
                required
              />
            </div>
            <div>
              <Select id="priority" required>
                <option value="">Select Priority</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </Select>
            </div>
            <div>
              <Textarea
                id="description"
                placeholder="Project Description"
                rows={3}
              />
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={() => setShowAddProject(false)}>
            Add Project
          </Button>
          <Button color="gray" onClick={() => setShowAddProject(false)}>
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default AdminDashboard;
