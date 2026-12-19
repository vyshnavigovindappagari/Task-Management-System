
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Paperclip,
  Upload,
  Download,
  Trash2,
  FileText,
  Image,
  FileSpreadsheet,
} from "lucide-react";
import toast from "react-hot-toast";

import taskService from "../services/taskService";

const TaskAttachments = ({ taskId }) => {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const inputRef = useRef(null);

  const loadFiles = useCallback(async () => {
    try {
      const data = await taskService.getAttachments(taskId);
      setFiles(data);
    } catch (error) {
      console.error("Loading attachments failed:", error);
      toast.error("Unable to load attachments");
    }
  }, [taskId]);

  
useEffect(() => {
  let ignore = false;

  taskService
    .getAttachments(taskId)
    .then((data) => {
      if (!ignore) {
        setFiles(data);
      }
    })
    .catch((error) => {
      if (!ignore) {
        console.error("Loading attachments failed:", error);
        toast.error("Unable to load attachments");
      }
    });

  return () => {
    ignore = true;
  };
}, [taskId]);


  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select a file first");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error("Maximum file size is 10 MB");
      return;
    }

    try {
      setLoading(true);

      await taskService.uploadAttachment(taskId, selectedFile);

      toast.success("File uploaded successfully!");

      setSelectedFile(null);

      if (inputRef.current) {
        inputRef.current.value = "";
      }

      await loadFiles();
    } catch (error) {
      console.error("Upload error:", error);

      toast.error(
        error.response?.data?.error ||
        error.response?.data?.message ||
        "Unable to upload file"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (file) => {
    try {
      const blob = await taskService.downloadAttachment(file.id);

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = file.originalFilename;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Unable to download file");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this attachment?")) return;

    try {
      await taskService.deleteAttachment(id);

      setFiles((current) =>
        current.filter((file) => file.id !== id)
      );

      toast.success("Attachment deleted");
    } catch (error) {
      console.error("Delete attachment error:", error);
      toast.error("Unable to delete attachment");
    }
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getIcon = (contentType) => {
    if (contentType?.startsWith("image/")) return Image;

    if (
      contentType?.includes("spreadsheet") ||
      contentType?.includes("excel")
    ) {
      return FileSpreadsheet;
    }

    return FileText;
  };

  return (
    <section className="attachments-card">
      <div className="attachments-heading">
        <div>
          <h2>
            <Paperclip size={20} />
            File Attachments
          </h2>
          <p>Upload documents related to this task.</p>
        </div>

        <span className="attachment-count">
          {files.length} files
        </span>
      </div>

      <div className="attachment-upload-area">
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.xls,.xlsx,.txt"
          onChange={(event) =>
            setSelectedFile(event.target.files?.[0] || null)
          }
        />

        <p>
          Supported: PDF, images, Word, Excel and TXT.
          Maximum size: 10 MB.
        </p>

        {selectedFile && (
          <div className="selected-file">
            <span>{selectedFile.name}</span>
            <span>{formatSize(selectedFile.size)}</span>
          </div>
        )}

        <button
          type="button"
          className="primary-button"
          onClick={handleUpload}
          disabled={loading || !selectedFile}
        >
          <Upload size={16} />
          {loading ? "Uploading..." : "Upload File"}
        </button>
      </div>

      <div className="attachment-list">
        {files.length === 0 ? (
          <div className="attachment-empty">
            No files attached to this task.
          </div>
        ) : (
          files.map((file) => {
            const Icon = getIcon(file.contentType);

            return (
              <div className="attachment-item" key={file.id}>
                <div className="attachment-file-icon">
                  <Icon size={21} />
                </div>

                <div className="attachment-file-info">
                  <strong>{file.originalFilename}</strong>
                  <span>
                    {formatSize(file.fileSize)} ·{" "}
                    {new Date(file.uploadedAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="attachment-actions">
                  <button
                    type="button"
                    onClick={() => handleDownload(file)}
                    title="Download"
                    aria-label="Download attachment"
                  >
                    <Download size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(file.id)}
                    title="Delete"
                    aria-label="Delete attachment"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};

export default TaskAttachments;
