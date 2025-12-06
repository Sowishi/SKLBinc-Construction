import React, { useState, useEffect } from 'react';
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../../../firebase.js';
import { FaEdit, FaTrash, FaHardHat, FaEye } from 'react-icons/fa';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewingProject, setViewingProject] = useState(null);
  const [activeTab, setActiveTab] = useState('team');
  const [editingProject, setEditingProject] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [projectDivisions, setProjectDivisions] = useState([]);
  const [projectTeamMembers, setProjectTeamMembers] = useState([]);
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [showPosModal, setShowPosModal] = useState(false);
  const [showDivModal, setShowDivModal] = useState(false);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [editingDept, setEditingDept] = useState(null);
  const [editingPos, setEditingPos] = useState(null);
  const [editingDiv, setEditingDiv] = useState(null);
  const [deptFormData, setDeptFormData] = useState({ name: '', description: '' });
  const [posFormData, setPosFormData] = useState({ name: '', department: '', description: '' });
  const [divFormData, setDivFormData] = useState({ name: '', description: '' });
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    projectCost: '',
    foreman: '',
    projectType: ''
  });

  useEffect(() => {
    fetchProjects();
    fetchEmployees();
  }, []);

  const fetchProjects = async () => {
    try {
      const projectsRef = collection(db, 'projects');
      const q = query(projectsRef, orderBy('startDate', 'desc'));
      const querySnapshot = await getDocs(q);
      const projectsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProjects(projectsData);
    } catch (error) {
      console.error('Error fetching projects:', error);
      alert('Error fetching projects. Please try again.');
    }
  };

  const fetchEmployees = async () => {
    try {
      const employeesRef = collection(db, 'employees');
      const querySnapshot = await getDocs(employeesRef);
      const employeesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setEmployees(employeesData.sort((a, b) => a.employeeName.localeCompare(b.employeeName)));
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const fetchProjectData = async (projectId) => {
    if (!projectId) return;
    
    try {
      // Fetch departments
      const deptRef = collection(db, `projects/${projectId}/departments`);
      const deptSnapshot = await getDocs(deptRef);
      const deptData = deptSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setDepartments(deptData);

      // Fetch positions
      const posRef = collection(db, `projects/${projectId}/positions`);
      const posSnapshot = await getDocs(posRef);
      const posData = posSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setPositions(posData);

      // Fetch divisions
      const divRef = collection(db, `projects/${projectId}/divisions`);
      const divSnapshot = await getDocs(divRef);
      const divData = divSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProjectDivisions(divData);

      // Fetch team members
      const teamRef = collection(db, `projects/${projectId}/teamMembers`);
      const teamSnapshot = await getDocs(teamRef);
      const teamData = teamSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProjectTeamMembers(teamData);
    } catch (error) {
      console.error('Error fetching project data:', error);
    }
  };

  useEffect(() => {
    if (viewingProject) {
      fetchProjectData(viewingProject.id);
    }
  }, [viewingProject]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.startDate || !formData.endDate || !formData.projectCost || !formData.foreman || !formData.projectType) {
      alert('Please fill in all required fields.');
      return;
    }

    // Validate dates
    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      alert('End date must be after start date.');
      return;
    }

    try {
      const projectData = {
        startDate: formData.startDate,
        endDate: formData.endDate,
        projectCost: parseFloat(formData.projectCost) || 0,
        foreman: formData.foreman.trim(),
        projectType: formData.projectType.trim(),
        createdAt: editingProject ? editingProject.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      if (editingProject) {
        const projectRef = doc(db, 'projects', editingProject.id);
        await updateDoc(projectRef, projectData);
        alert('Project updated successfully!');
      } else {
        await addDoc(collection(db, 'projects'), projectData);
        alert('Project added successfully!');
      }

      resetForm();
      fetchProjects();
    } catch (error) {
      console.error('Error saving project:', error);
      alert('Error saving project. Please try again.');
    }
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setFormData({
      startDate: project.startDate || '',
      endDate: project.endDate || '',
      projectCost: project.projectCost?.toString() || '',
      foreman: project.foreman || '',
      projectType: project.projectType || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (projectId) => {
    if (!window.confirm('Are you sure you want to delete this project?')) {
      return;
    }

    try {
      await deleteDoc(doc(db, 'projects', projectId));
      alert('Project deleted successfully!');
      fetchProjects();
    } catch (error) {
      console.error('Error deleting project:', error);
      alert('Error deleting project. Please try again.');
    }
  };

  const resetForm = () => {
    setFormData({
      startDate: '',
      endDate: '',
      projectCost: '',
      foreman: '',
      projectType: ''
    });
    setEditingProject(null);
    setShowModal(false);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 2
    }).format(parseFloat(amount) || 0);
  };

  const getProjectStatus = (project) => {
    const today = new Date();
    const startDate = new Date(project.startDate);
    const endDate = new Date(project.endDate);
    
    if (today < startDate) {
      return { status: 'Upcoming', color: 'bg-blue-100 text-blue-800' };
    } else if (today >= startDate && today <= endDate) {
      return { status: 'In Progress', color: 'bg-yellow-100 text-yellow-800' };
    } else {
      return { status: 'Completed', color: 'bg-green-100 text-green-800' };
    }
  };

  const calculateDaysRemaining = (endDate) => {
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = end - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow-lg rounded-lg p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <FaHardHat className="mr-2 text-yellow-600" />
              Manage Projects
            </h2>
            <p className="text-sm text-gray-600 mt-1">Create and manage construction projects</p>
          </div>
          <button
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors flex items-center space-x-2"
          >
            <span>+</span>
            <span>Add Project</span>
          </button>
        </div>
      </div>

      {/* Projects Table */}
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Project Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Start Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  End Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Project Cost
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Foreman/Project Manager
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {projects.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-4 text-center text-gray-500">
                    No projects found. Click "Add Project" to create a new project.
                  </td>
                </tr>
              ) : (
                projects.map((project) => {
                  const projectStatus = getProjectStatus(project);
                  const daysRemaining = calculateDaysRemaining(project.endDate);
                  
                  return (
                    <tr key={project.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {project.projectType}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(project.startDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(project.endDate).toLocaleDateString()}
                        {daysRemaining > 0 && daysRemaining <= 30 && (
                          <span className="ml-2 text-xs text-orange-600">({daysRemaining} days left)</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                        {formatCurrency(project.projectCost)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {project.foreman}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${projectStatus.color}`}>
                          {projectStatus.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                        <div className="flex justify-center space-x-3">
                          <button
                            onClick={() => {
                              setViewingProject(project);
                              setShowViewModal(true);
                              setActiveTab('dept-pos');
                            }}
                            className="text-green-600 hover:text-green-900 transition-colors"
                            title="View"
                          >
                            <FaEye />
                          </button>
                          <button
                            onClick={() => handleEdit(project)}
                            className="text-blue-600 hover:text-blue-900 transition-colors"
                            title="Edit"
                          >
                            <FaEdit />
                          </button>
                          <button
                            onClick={() => handleDelete(project.id)}
                            className="text-red-600 hover:text-red-900 transition-colors"
                            title="Delete"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">
                  {editingProject ? 'Edit Project' : 'Add New Project'}
                </h3>
                <button
                  onClick={resetForm}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleChange}
                      required
                      min={formData.startDate}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Project Cost <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="projectCost"
                    value={formData.projectCost}
                    onChange={handleChange}
                    required
                    min="0"
                    step="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Foreman/Project Manager <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="foreman"
                    value={formData.foreman}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  >
                    <option value="">Select Foreman</option>
                    {employees.map((employee) => (
                      <option key={employee.id} value={employee.employeeName}>
                        {employee.employeeName} - {employee.department}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Project Type <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="projectType"
                    value={formData.projectType}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="e.g., Residential Building, Commercial Complex, Infrastructure"
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-yellow-600 text-white py-2 px-4 rounded-md hover:bg-yellow-700 transition-colors font-medium"
                  >
                    {editingProject ? 'Update Project' : 'Add Project'}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* View Project Modal */}
      {showViewModal && viewingProject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">{viewingProject.projectType}</h3>
                  <div className="mt-2 space-y-1 text-sm text-gray-600">
                    <p><span className="font-medium">Foreman/Project Manager:</span> {viewingProject.foreman}</p>
                    <p><span className="font-medium">Project Cost:</span> {formatCurrency(viewingProject.projectCost)}</p>
                    <p><span className="font-medium">Period:</span> {new Date(viewingProject.startDate).toLocaleDateString()} - {new Date(viewingProject.endDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowViewModal(false);
                    setViewingProject(null);
                  }}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200">
              <div className="flex space-x-1 px-6">
                <button
                  onClick={() => setActiveTab('team')}
                  className={`px-6 py-3 font-medium text-sm transition-colors ${
                    activeTab === 'team'
                      ? 'text-yellow-600 border-b-2 border-yellow-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Project Team
                </button>
                <button
                  onClick={() => setActiveTab('dept-pos')}
                  className={`px-6 py-3 font-medium text-sm transition-colors ${
                    activeTab === 'dept-pos'
                      ? 'text-yellow-600 border-b-2 border-yellow-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Department and Position
                </button>
                <button
                  onClick={() => setActiveTab('division')}
                  className={`px-6 py-3 font-medium text-sm transition-colors ${
                    activeTab === 'division'
                      ? 'text-yellow-600 border-b-2 border-yellow-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Project Division
                </button>
              </div>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'team' && (
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-lg font-semibold text-gray-800">Project Team</h4>
                      <button
                        onClick={() => {
                          setSelectedEmployeeId('');
                          setShowTeamModal(true);
                        }}
                        className="px-3 py-1 bg-yellow-600 text-white text-sm rounded-md hover:bg-yellow-700 transition-colors"
                      >
                        + Add Employee
                      </button>
                    </div>
                    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                      {projectTeamMembers.length === 0 ? (
                        <div className="p-4 text-center text-gray-500">
                          No employees added to this project yet
                        </div>
                      ) : (
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee Name</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date Hired</th>
                              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {projectTeamMembers.map((member) => {
                              const employee = employees.find(emp => emp.id === member.employeeId);
                              return (
                                <tr key={member.id}>
                                  <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                    {employee ? employee.employeeName : member.employeeName || 'Unknown'}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-600">
                                    {employee ? employee.department : '-'}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-600">
                                    {employee && employee.dateHired ? new Date(employee.dateHired).toLocaleDateString() : '-'}
                                  </td>
                                  <td className="px-4 py-3 text-center text-sm">
                                    <button
                                      onClick={async () => {
                                        if (window.confirm('Remove this employee from the project?')) {
                                          try {
                                            await deleteDoc(doc(db, `projects/${viewingProject.id}/teamMembers`, member.id));
                                            fetchProjectData(viewingProject.id);
                                            alert('Employee removed from project successfully!');
                                          } catch (error) {
                                            console.error('Error removing employee:', error);
                                            alert('Error removing employee. Please try again.');
                                          }
                                        }
                                      }}
                                      className="text-red-600 hover:text-red-900 transition-colors"
                                      title="Remove"
                                    >
                                      <FaTrash />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'dept-pos' && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800 mb-4">Department and Position</h4>
                    
                    {/* Department Section */}
                    <div className="mb-6">
                      <div className="flex justify-between items-center mb-3">
                        <h5 className="text-md font-medium text-gray-700">Department</h5>
                        <button
                          onClick={() => {
                            setEditingDept(null);
                            setDeptFormData({ name: '', description: '' });
                            setShowDeptModal(true);
                          }}
                          className="px-3 py-1 bg-yellow-600 text-white text-sm rounded-md hover:bg-yellow-700 transition-colors"
                        >
                          + Add Department
                        </button>
                      </div>
                      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                        {departments.length === 0 ? (
                          <div className="p-4 text-center text-gray-500">
                            No departments added yet
                          </div>
                        ) : (
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {departments.map((dept) => (
                                <tr key={dept.id}>
                                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{dept.name}</td>
                                  <td className="px-4 py-3 text-sm text-gray-600">{dept.description || '-'}</td>
                                  <td className="px-4 py-3 text-center text-sm">
                                    <div className="flex justify-center space-x-2">
                                      <button
                                        onClick={() => {
                                          setEditingDept(dept);
                                          setDeptFormData({ name: dept.name, description: dept.description || '' });
                                          setShowDeptModal(true);
                                        }}
                                        className="text-blue-600 hover:text-blue-900"
                                      >
                                        <FaEdit />
                                      </button>
                                      <button
                                        onClick={async () => {
                                          if (window.confirm('Delete this department?')) {
                                            await deleteDoc(doc(db, `projects/${viewingProject.id}/departments`, dept.id));
                                            fetchProjectData(viewingProject.id);
                                          }
                                        }}
                                        className="text-red-600 hover:text-red-900"
                                      >
                                        <FaTrash />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                    </div>

                    {/* Position Section */}
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <h5 className="text-md font-medium text-gray-700">Position</h5>
                        <button
                          onClick={() => {
                            setEditingPos(null);
                            setPosFormData({ name: '', department: '', description: '' });
                            setShowPosModal(true);
                          }}
                          className="px-3 py-1 bg-yellow-600 text-white text-sm rounded-md hover:bg-yellow-700 transition-colors"
                        >
                          + Add Position
                        </button>
                      </div>
                      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                        {positions.length === 0 ? (
                          <div className="p-4 text-center text-gray-500">
                            No positions added yet
                          </div>
                        ) : (
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {positions.map((pos) => (
                                <tr key={pos.id}>
                                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{pos.name}</td>
                                  <td className="px-4 py-3 text-sm text-gray-600">{pos.department || '-'}</td>
                                  <td className="px-4 py-3 text-sm text-gray-600">{pos.description || '-'}</td>
                                  <td className="px-4 py-3 text-center text-sm">
                                    <div className="flex justify-center space-x-2">
                                      <button
                                        onClick={() => {
                                          setEditingPos(pos);
                                          setPosFormData({ name: pos.name, department: pos.department || '', description: pos.description || '' });
                                          setShowPosModal(true);
                                        }}
                                        className="text-blue-600 hover:text-blue-900"
                                      >
                                        <FaEdit />
                                      </button>
                                      <button
                                        onClick={async () => {
                                          if (window.confirm('Delete this position?')) {
                                            await deleteDoc(doc(db, `projects/${viewingProject.id}/positions`, pos.id));
                                            fetchProjectData(viewingProject.id);
                                          }
                                        }}
                                        className="text-red-600 hover:text-red-900"
                                      >
                                        <FaTrash />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'division' && (
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-lg font-semibold text-gray-800">Project Division</h4>
                      <button
                        onClick={() => {
                          setEditingDiv(null);
                          setDivFormData({ name: '', description: '' });
                          setShowDivModal(true);
                        }}
                        className="px-3 py-1 bg-yellow-600 text-white text-sm rounded-md hover:bg-yellow-700 transition-colors"
                      >
                        + Add Division
                      </button>
                    </div>
                    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                      {projectDivisions.length === 0 ? (
                        <div className="p-4 text-center text-gray-500">
                          No divisions added yet
                        </div>
                      ) : (
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {projectDivisions.map((div) => (
                              <tr key={div.id}>
                                <td className="px-4 py-3 text-sm font-medium text-gray-900">{div.name}</td>
                                <td className="px-4 py-3 text-sm text-gray-600">{div.description || '-'}</td>
                                <td className="px-4 py-3 text-center text-sm">
                                  <div className="flex justify-center space-x-2">
                                    <button
                                      onClick={() => {
                                        setEditingDiv(div);
                                        setDivFormData({ name: div.name, description: div.description || '' });
                                        setShowDivModal(true);
                                      }}
                                      className="text-blue-600 hover:text-blue-900"
                                    >
                                      <FaEdit />
                                    </button>
                                    <button
                                      onClick={async () => {
                                        if (window.confirm('Delete this division?')) {
                                          await deleteDoc(doc(db, `projects/${viewingProject.id}/divisions`, div.id));
                                          fetchProjectData(viewingProject.id);
                                        }
                                      }}
                                      className="text-red-600 hover:text-red-900"
                                    >
                                      <FaTrash />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => {
                  setShowViewModal(false);
                  setViewingProject(null);
                }}
                className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Department Modal */}
      {showDeptModal && viewingProject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                {editingDept ? 'Edit Department' : 'Add Department'}
              </h3>
              <form onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const data = { name: deptFormData.name.trim(), description: deptFormData.description.trim() };
                  if (editingDept) {
                    await updateDoc(doc(db, `projects/${viewingProject.id}/departments`, editingDept.id), data);
                  } else {
                    await addDoc(collection(db, `projects/${viewingProject.id}/departments`), data);
                  }
                  setShowDeptModal(false);
                  fetchProjectData(viewingProject.id);
                } catch (error) {
                  console.error('Error saving department:', error);
                  alert('Error saving department');
                }
              }}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                    <input
                      type="text"
                      value={deptFormData.name}
                      onChange={(e) => setDeptFormData({ ...deptFormData, name: e.target.value })}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      value={deptFormData.description}
                      onChange={(e) => setDeptFormData({ ...deptFormData, description: e.target.value })}
                      rows="3"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                  </div>
                </div>
                <div className="flex space-x-3 mt-6">
                  <button type="submit" className="flex-1 bg-yellow-600 text-white py-2 rounded-md hover:bg-yellow-700">
                    {editingDept ? 'Update' : 'Add'}
                  </button>
                  <button type="button" onClick={() => setShowDeptModal(false)} className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-md hover:bg-gray-300">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Position Modal */}
      {showPosModal && viewingProject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                {editingPos ? 'Edit Position' : 'Add Position'}
              </h3>
              <form onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const data = {
                    name: posFormData.name.trim(),
                    department: posFormData.department.trim(),
                    description: posFormData.description.trim()
                  };
                  if (editingPos) {
                    await updateDoc(doc(db, `projects/${viewingProject.id}/positions`, editingPos.id), data);
                  } else {
                    await addDoc(collection(db, `projects/${viewingProject.id}/positions`), data);
                  }
                  setShowPosModal(false);
                  fetchProjectData(viewingProject.id);
                } catch (error) {
                  console.error('Error saving position:', error);
                  alert('Error saving position');
                }
              }}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                    <input
                      type="text"
                      value={posFormData.name}
                      onChange={(e) => setPosFormData({ ...posFormData, name: e.target.value })}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Department *</label>
                    <select
                      value={posFormData.department}
                      onChange={(e) => setPosFormData({ ...posFormData, department: e.target.value })}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    >
                      <option value="">Select Department</option>
                      {departments.map((dept) => (
                        <option key={dept.id} value={dept.name}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      value={posFormData.description}
                      onChange={(e) => setPosFormData({ ...posFormData, description: e.target.value })}
                      rows="3"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                  </div>
                </div>
                <div className="flex space-x-3 mt-6">
                  <button type="submit" className="flex-1 bg-yellow-600 text-white py-2 rounded-md hover:bg-yellow-700">
                    {editingPos ? 'Update' : 'Add'}
                  </button>
                  <button type="button" onClick={() => setShowPosModal(false)} className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-md hover:bg-gray-300">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Division Modal */}
      {showDivModal && viewingProject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                {editingDiv ? 'Edit Division' : 'Add Division'}
              </h3>
              <form onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const data = { name: divFormData.name.trim(), description: divFormData.description.trim() };
                  if (editingDiv) {
                    await updateDoc(doc(db, `projects/${viewingProject.id}/divisions`, editingDiv.id), data);
                  } else {
                    await addDoc(collection(db, `projects/${viewingProject.id}/divisions`), data);
                  }
                  setShowDivModal(false);
                  fetchProjectData(viewingProject.id);
                } catch (error) {
                  console.error('Error saving division:', error);
                  alert('Error saving division');
                }
              }}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                    <input
                      type="text"
                      value={divFormData.name}
                      onChange={(e) => setDivFormData({ ...divFormData, name: e.target.value })}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      value={divFormData.description}
                      onChange={(e) => setDivFormData({ ...divFormData, description: e.target.value })}
                      rows="3"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                  </div>
                </div>
                <div className="flex space-x-3 mt-6">
                  <button type="submit" className="flex-1 bg-yellow-600 text-white py-2 rounded-md hover:bg-yellow-700">
                    {editingDiv ? 'Update' : 'Add'}
                  </button>
                  <button type="button" onClick={() => setShowDivModal(false)} className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-md hover:bg-gray-300">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Add Employee to Project Team Modal */}
      {showTeamModal && viewingProject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Add Employee to Project Team</h3>
              <form onSubmit={async (e) => {
                e.preventDefault();
                if (!selectedEmployeeId) {
                  alert('Please select an employee');
                  return;
                }

                try {
                  // Check if employee is already in the team
                  const existingMember = projectTeamMembers.find(
                    member => member.employeeId === selectedEmployeeId
                  );
                  
                  if (existingMember) {
                    alert('This employee is already in the project team');
                    return;
                  }

                  const selectedEmployee = employees.find(emp => emp.id === selectedEmployeeId);
                  if (!selectedEmployee) {
                    alert('Employee not found');
                    return;
                  }

                  const teamMemberData = {
                    employeeId: selectedEmployeeId,
                    employeeName: selectedEmployee.employeeName,
                    department: selectedEmployee.department || '',
                    dateAdded: new Date().toISOString()
                  };

                  await addDoc(collection(db, `projects/${viewingProject.id}/teamMembers`), teamMemberData);
                  setShowTeamModal(false);
                  setSelectedEmployeeId('');
                  fetchProjectData(viewingProject.id);
                  alert('Employee added to project team successfully!');
                } catch (error) {
                  console.error('Error adding employee:', error);
                  alert('Error adding employee. Please try again.');
                }
              }}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Select Employee *
                    </label>
                    <select
                      value={selectedEmployeeId}
                      onChange={(e) => setSelectedEmployeeId(e.target.value)}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    >
                      <option value="">Select an employee</option>
                      {employees
                        .filter(emp => !projectTeamMembers.some(member => member.employeeId === emp.id))
                        .map((employee) => (
                          <option key={employee.id} value={employee.id}>
                            {employee.employeeName} - {employee.department}
                          </option>
                        ))}
                    </select>
                    {employees.filter(emp => !projectTeamMembers.some(member => member.employeeId === emp.id)).length === 0 && (
                      <p className="text-xs text-gray-500 mt-1">All employees are already in the project team</p>
                    )}
                  </div>
                </div>
                <div className="flex space-x-3 mt-6">
                  <button type="submit" className="flex-1 bg-yellow-600 text-white py-2 rounded-md hover:bg-yellow-700">
                    Add Employee
                  </button>
                  <button 
                    type="button" 
                    onClick={() => {
                      setShowTeamModal(false);
                      setSelectedEmployeeId('');
                    }} 
                    className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-md hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
