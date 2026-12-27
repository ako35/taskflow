import React from "react";
import type { TaskForm, WorkspaceMemberInfo } from "../../types";
import { UiGlyph } from "../ui/Icons";

type AddTaskPanelProps = {
  form: TaskForm;
  loading: boolean;
  isFormValid: boolean;
  members: WorkspaceMemberInfo[];
  onChangeForm: (
    field: keyof TaskForm,
  ) => (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => void;
  onClearReminder: () => void;
  onSubmit: () => void;
  onHideForm: () => void;
};

function memberLabel(member: WorkspaceMemberInfo) {
  const name = [member.firstName, member.lastName].filter(Boolean).join(" ").trim();
  return name || member.email;
}

export default function AddTaskPanel({
  form,
  loading,
  isFormValid,
  members,
  onChangeForm,
  onClearReminder,
  onSubmit,
  onHideForm,
}: AddTaskPanelProps) {
  return (
    <div className="add-task-overlay" onClick={onHideForm}>
      <section
        className="add-task-page"
        aria-label="Yeni görev sayfası"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="add-task-head">
          <h3>Yeni Görev</h3>
          <button
            type="button"
            className="task-details-close"
            onClick={onHideForm}
            aria-label="Yeni görev sayfasını kapat"
          >
            <UiGlyph icon="close" />
          </button>
        </div>

        <div className="add-task-body">
          <label className="add-task-field">
            <span>Görev Başlığı</span>
            <input
              type="text"
              placeholder="Görev başlığı"
              value={form.title}
              onChange={onChangeForm("title")}
              autoFocus
            />
          </label>

          <label className="add-task-field">
            <span>Atanan Kişi</span>
            <select
              value={form.assigneeId ?? ""}
              onChange={onChangeForm("assigneeId")}
            >
              <option value="">Atanmadı</option>
              {members.map((member) => (
                <option key={member.id} value={String(member.id)}>
                  {memberLabel(member)}
                </option>
              ))}
            </select>
          </label>

          <label className="add-task-field">
            <span>Hatırlatıcı</span>
            <div className="add-task-reminder-controls">
              <input
                type="datetime-local"
                value={form.remindAt ?? ""}
                onChange={onChangeForm("remindAt")}
                aria-label="Hatırlatıcı tarihi ve saati"
              />
              {form.remindAt ? (
                <button
                  type="button"
                  className="btn-secondary add-task-reminder-clear"
                  onClick={onClearReminder}
                >
                  Kaldır
                </button>
              ) : null}
            </div>
          </label>

          {form.remindAt ? (
            <label className="reminder-repeat">
              <input
                type="checkbox"
                checked={form.remindMonthly ?? false}
                onChange={onChangeForm("remindMonthly")}
              />
              Her ay tekrarla
            </label>
          ) : null}

          <label className="add-task-field">
            <span>Önem</span>
            <select value={form.priority} onChange={onChangeForm("priority")}>
              <option value="Acil">Acil</option>
              <option value="Yüksek">Yüksek</option>
              <option value="Orta">Orta</option>
              <option value="Düşük">Düşük</option>
            </select>
          </label>

          <label className="add-task-field">
            <span>Durum</span>
            <select value={form.status} onChange={onChangeForm("status")}>
              <option value="Yapılacak">Yapılacak</option>
              <option value="Tamamlandı">Tamamlandı</option>
            </select>
          </label>

          <div className="form-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={onSubmit}
              disabled={loading || !isFormValid}
            >
              Kaydet
            </button>
            <button type="button" className="btn-secondary" onClick={onHideForm}>
              İptal
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
