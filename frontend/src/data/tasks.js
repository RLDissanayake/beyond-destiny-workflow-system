// TEMPORARY MOCK DATA, for building the UI only.
// When the backend is ready, delete this file and the mock parts of
// services/taskService.js and pages/employee/TaskBoard.jsx (marked MOCK).
// The names below are made up. The documents don't list real employees.

export const MOCK_EMPLOYEES = [
    { id: 'e1', name: 'Nimal Perera', employeeType: 'Retouching' },
    { id: 'e2', name: 'Kasun Silva', employeeType: 'Retouching' },
    { id: 'e3', name: 'Dilini Fernando', employeeType: 'Editing' },
    { id: 'e4', name: 'Tharindu Jayasinghe', employeeType: 'Editing' },
    { id: 'e5', name: 'Sanduni Wickrama', employeeType: 'Album Design' },
]


export const PREREQUISITES = {
    'Photo Selection': { type: 'Filtering', label: 'filtering' },
    Editing: { type: 'Photo Selection', label: 'photo selection' },
    'Photo Retouching': { type: 'Editing', label: 'photo editing' },
    'Album Design': { type: 'Photo Retouching', label: 'photo retouching' },
}


export const mockTasks = [
  // P001 Inami & Dimuth: editing is still in progress, so retouching and album are locked
    {id: 't20',assigneeId: 'e3',taskType: 'Filtering',workflowStage: 'filtering',projectId: 'P001',projectName: "Inami & Dimuth's wedding",clientPhoto: null, priority: 'High',dueDate: '2026-10-25',status: 'completed',completedAt: '2026-10-24'},
    {id: 't21',assigneeId: 'e3',taskType: 'Photo Selection',workflowStage: 'selecting',projectId: 'P001',projectName: "Inami & Dimuth's wedding",clientPhoto: null,priority: 'High',dueDate: '2026-10-30',status: 'completed',completedAt: '2026-10-29',},
    { id: 't1', assigneeId: 'e3', taskType: 'Editing',workflowStage:'editing', projectId: 'P001', projectName: "Inami & Dimuth's wedding", clientPhoto: null, priority: 'High', dueDate: '2026-11-06', status: 'in-progress', progress: 75 },
    { id: 't2', assigneeId: 'e1', taskType: 'Photo Retouching',workflowStage:'retouching', projectId: 'P001', projectName: "Inami & Dimuth's wedding", clientPhoto: null, priority: 'High', dueDate: '2026-11-12', status: 'not-started' },
    { id: 't3', assigneeId: 'e5', taskType: 'Album Design', projectId: 'P001', projectName: "Inami & Dimuth's wedding", clientPhoto: null, priority: 'Medium', dueDate: '2026-11-22', status: 'not-started' },
    {id: 't22',assigneeId: 'e4',taskType: 'Video Editing',workflowStage: 'video',projectId: 'P001',projectName: "Inami & Dimuth's wedding",clientPhoto: null,priority: 'Medium',dueDate: '2026-11-28',status: 'in-progress',progress: 30},

  // P006 Wendi & Sanuka Preshoot: editing done, so retouching is ready
    { id: 't4', assigneeId: 'e4', taskType: 'Editing', workflowStage:'editing', projectId: 'P006', projectName: 'Wendi & Sanuka Preshoot', clientPhoto: null, priority: 'Low', dueDate: '2026-11-05', status: 'completed', completedAt: '2026-10-29' },
    { id: 't5', assigneeId: 'e1', taskType: 'Photo Retouching', workflowStage:'retouching', projectId: 'P006', projectName: 'Wendi & Sanuka Preshoot', clientPhoto: null, priority: 'Low', dueDate: '2026-11-18', status: 'not-started' },

  // P003 Sabina & Zakaria: editing not started (overdue), so retouching is locked
    { id: 't6', assigneeId: 'e4', taskType: 'Editing', workflowStage:'editing', projectId: 'P003', projectName: "Sabina & Zakaria's wedding", clientPhoto: null, priority: 'High', dueDate: '2026-10-30', status: 'not-started' },
    { id: 't7', assigneeId: 'e1', taskType: 'Photo Retouching', workflowStage:'retouching', projectId: 'P003', projectName: "Sabina & Zakaria's wedding", clientPhoto: null, priority: 'High', dueDate: '2026-11-25', status: 'not-started' },

  // P004 Viruni & Helitha: retouching in progress, album locked
    { id: 't8', assigneeId: 'e3', taskType: 'Editing', workflowStage:'editing', projectId: 'P004', projectName: "Viruni & Helitha's wedding", clientPhoto: null, priority: 'Medium', dueDate: '2026-10-30', status: 'completed', completedAt: '2026-10-25' },
    { id: 't9', assigneeId: 'e1', taskType: 'Photo Retouching', workflowStage:'retouching', projectId: 'P004', projectName: "Viruni & Helitha's wedding", clientPhoto: null, priority: 'Medium', dueDate: '2026-11-09', status: 'in-progress', progress: 60 },
    { id: 't10', assigneeId: 'e5', taskType: 'Album Design', projectId: 'P004', projectName: "Viruni & Helitha's wedding", clientPhoto: null, priority: 'Low', dueDate: '2026-11-28', status: 'not-started' },

  // P005 Madura & Kristian: retouching completed, album is ready
    { id: 't11', assigneeId: 'e4', taskType: 'Editing', workflowStage:'editing', projectId: 'P005', projectName: "Madura & Kristian's wedding", clientPhoto: null, priority: 'Low', dueDate: '2026-10-15', status: 'completed', completedAt: '2026-10-14' },
    { id: 't12', assigneeId: 'e1', taskType: 'Photo Retouching', workflowStage:'retouching',  projectId: 'P005', projectName: "Madura & Kristian's wedding", clientPhoto: null, priority: 'Low', dueDate: '2026-10-20', status: 'completed', completedAt: '2026-10-18' },
    { id: 't13', assigneeId: 'e5', taskType: 'Album Design', projectId: 'P005', projectName: "Madura & Kristian's wedding", clientPhoto: null, priority: 'Medium', dueDate: '2026-11-20', status: 'not-started' },

  // P007 Anne & Michael: retouching completed
    { id: 't14', assigneeId: 'e3', taskType: 'Editing', workflowStage:'editing', projectId: 'P007', projectName: "Anne & Michael's wedding", clientPhoto: null, priority: 'Low', dueDate: '2026-10-24', status: 'completed', completedAt: '2026-10-23' },
    { id: 't15', assigneeId: 'e1', taskType: 'Photo Retouching', workflowStage:'retouching', projectId: 'P007', projectName: "Anne & Michael's wedding", clientPhoto: null, priority: 'Low', dueDate: '2026-10-28', status: 'completed', completedAt: '2026-10-27' },

  // P002 Sathya & Sandeep: Kasun's retouching is locked until editing is done
    { id: 't16', assigneeId: 'e3', taskType: 'Editing', workflowStage:'editing', projectId: 'P002', projectName: "Sathya & Sandeep's wedding", clientPhoto: null, priority: 'Medium', dueDate: '2026-11-14', status: 'not-started' },
    { id: 't17', assigneeId: 'e2', taskType: 'Photo Retouching', workflowStage:'retouching', projectId: 'P002', projectName: "Sathya & Sandeep's wedding", clientPhoto: null, priority: 'Medium', dueDate: '2026-11-20', status: 'not-started' },

  // P008 Nimali & Ruwan: editing done, so Kasun's retouching is ready
    { id: 't18', assigneeId: 'e4', taskType: 'Editing', workflowStage:'editing', projectId: 'P008', projectName: "Nimali & Ruwan's wedding", clientPhoto: null, priority: 'High', dueDate: '2026-11-03', status: 'completed', completedAt: '2026-11-01' },
    { id: 't19', assigneeId: 'e2', taskType: 'Photo Retouching', workflowStage:'retouching', projectId: 'P008', projectName: "Nimali & Ruwan's wedding", clientPhoto: null, priority: 'High', dueDate: '2026-11-08', status: 'not-started' },
]