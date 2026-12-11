import { apiClient } from './client';

export interface StudyMaterial {
  id: number;
  title: string;
  description: string | null;
  category: string;
  materialType: StudyMaterialType;
  tags: string[];
  fileName: string;
  fileType: string;
  fileSize: number;
  published: boolean;
  uploadedById: number;
  uploadedByName: string;
  createdAt: string;
  updatedAt: string;
}

export type StudyMaterialType = 'NOTES' | 'TUTORIAL' | 'PRACTICE_SET' | 'REFERENCE';

export interface UpdateStudyMaterialPayload {
  title: string;
  description?: string;
  category: string;
  materialType?: StudyMaterialType;
  tags?: string;
  published?: boolean;
}

export const fetchStaffMaterials = async (): Promise<StudyMaterial[]> => {
  const res = await apiClient.get<StudyMaterial[]>('/staff/materials');
  return res.data;
};

export const uploadStaffMaterial = async (formData: FormData): Promise<StudyMaterial> => {
  const res = await apiClient.post<StudyMaterial>('/staff/materials', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};

export const updateStaffMaterial = async (
  id: number,
  payload: UpdateStudyMaterialPayload
): Promise<StudyMaterial> => {
  const res = await apiClient.put<StudyMaterial>(`/staff/materials/${id}`, payload);
  return res.data;
};

export const togglePublishMaterial = async (
  id: number,
  published: boolean
): Promise<StudyMaterial> => {
  const res = await apiClient.patch<StudyMaterial>(
    `/staff/materials/${id}/publish`,
    null,
    { params: { published } }
  );
  return res.data;
};

export const deleteStaffMaterial = async (id: number): Promise<void> => {
  await apiClient.delete(`/staff/materials/${id}`);
};

export const fetchStudentMaterials = async (
  q?: string,
  category?: string,
  materialType?: StudyMaterialType
): Promise<StudyMaterial[]> => {
  const res = await apiClient.get<StudyMaterial[]>('/student/materials', {
    params: {
      q: q?.trim() || undefined,
      category: category?.trim() || undefined,
      type: materialType || undefined,
    },
  });
  return res.data;
};

export const fetchMaterialFile = async (id: number, isStaff = false): Promise<Blob> => {
  const endpoint = isStaff ? `/staff/materials/${id}/download` : `/student/materials/${id}/download`;
  const res = await apiClient.get<Blob>(endpoint, { responseType: 'blob' });
  return res.data;
};

export const downloadMaterial = async (
  id: number,
  fileName: string,
  isStaff = false
): Promise<void> => {
  const blob = await fetchMaterialFile(id, isStaff);
  const blobUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000);
};
