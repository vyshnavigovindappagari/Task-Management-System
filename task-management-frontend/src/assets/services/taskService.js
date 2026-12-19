
import api from "./api";

const taskService = {
  getAllTasks: async (filters = {}) => {
    const response = await api.get("/api/tasks", {
      params: Object.fromEntries(
        Object.entries(filters).filter(
          ([, value]) => value !== "" && value != null
        )
      ),
    });

    return response.data;
  },

  getTaskById: async (id) =>
    (await api.get(`/api/tasks/${id}`)).data,

  addTask: async (taskData) =>
    (await api.post("/api/tasks", taskData)).data,

  updateTask: async (id, taskData) =>
    (await api.put(`/api/tasks/${id}`, taskData)).data,

  completeTask: async (id) =>
    (await api.patch(`/api/tasks/${id}/complete`)).data,

  deleteTask: async (id) =>
    (await api.delete(`/api/tasks/${id}`)).data,
  duplicateTask: async (id) =>
    (await api.post(`/api/tasks/${id}/duplicate`)).data,

  
uploadAttachment: async (taskId, file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post(
        `/api/tasks/${taskId}/attachments`,
        formData
    );

    return response.data;
},


  getAttachments: async (taskId) =>
    (
      await api.get(`/api/tasks/${taskId}/attachments`)
    ).data,

  downloadAttachment: async (attachmentId) =>
    (
      await api.get(
        `/api/attachments/${attachmentId}/download`,
        { responseType: "blob" }
      )
    ).data,

  deleteAttachment: async (attachmentId) =>
    (
      await api.delete(`/api/attachments/${attachmentId}`)
    ).data,
};

export default taskService;
