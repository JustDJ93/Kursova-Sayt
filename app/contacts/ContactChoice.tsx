"use client";

import { FormEvent, useMemo, useState } from "react";
import { contactContent } from "../content";

type ContactMethod = "email" | "viber" | "whatsapp";
type SubmitState = "idle" | "sending" | "success" | "error";

type DriveFolder = {
  folderId: string;
  folderName: string;
  folderUrl: string;
};

type UploadedFile = {
  bytes: number;
  name: string;
  url: string;
};

const methodLabels: Record<ContactMethod, string> = {
  email: "Имейл",
  viber: "Viber",
  whatsapp: "WhatsApp",
};

const courseOptions = [
  "1 курс",
  "2 курс",
  "3 курс",
  "4 курс",
  "Магистър",
  "Друго",
];

export default function ContactChoice() {
  const [method, setMethod] = useState<ContactMethod>("email");
  const [course, setCourse] = useState("");
  const [fileNames, setFileNames] = useState<string[]>([]);
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [submitMessage, setSubmitMessage] = useState("");

  const whatsappHref = useMemo(() => {
    const message = encodeURIComponent(contactContent.whatsappMessage);
    return `https://wa.me/${contactContent.phoneE164}?text=${message}`;
  }, []);

  const viberHref = useMemo(() => {
    const message = encodeURIComponent(contactContent.viberMessage);
    return `viber://chat?number=%2B${contactContent.phoneE164}&text=${message}`;
  }, []);

  async function createDriveFolder(formData: FormData) {
    const response = await fetch("/api/drive-folder", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: String(formData.get("name") || ""),
        subject: String(formData.get("subject") || ""),
      }),
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Папката за файловете не може да бъде създадена.");
    }

    return result as DriveFolder;
  }

  async function createDriveUploadSession(folderId: string, file: File) {
    const response = await fetch("/api/drive-upload-session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        folderId,
        mimeType: file.type || "application/octet-stream",
        name: file.name,
        size: file.size,
      }),
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || `Файлът "${file.name}" не може да бъде качен.`);
    }

    return String(result.uploadUrl || "");
  }

  async function uploadFiles(formData: FormData, files: File[]) {
    if (files.length === 0) {
      return [];
    }

    const folder = await createDriveFolder(formData);
    const uploadedFiles = await Promise.all(
      files.map(async (file) => {
        const uploadUrl = await createDriveUploadSession(folder.folderId, file);

        const response = await fetch(uploadUrl, {
          method: "PUT",
          headers: {
            "Content-Type": file.type || "application/octet-stream",
          },
          body: file,
        });
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error?.message || `Файлът "${file.name}" не беше качен.`);
        }

        return {
          bytes: result.bytes || file.size,
          name: file.name,
          url: result.webViewLink || result.webContentLink || folder.folderUrl,
        } satisfies UploadedFile;
      })
    );

    return [
      {
        bytes: 0,
        name: `Папка с файловете: ${folder.folderName}`,
        url: folder.folderUrl,
      },
      ...uploadedFiles,
    ] satisfies UploadedFile[];
  }

  async function handleEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitState("sending");
    setSubmitMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const files = Array.from(formData.getAll("attachments")).filter(
      (file): file is File => file instanceof File && file.size > 0
    );

    try {
      setSubmitMessage(
        files.length > 0 ? "Качване на файловете..." : "Изпращане..."
      );
      const uploadedFiles = await uploadFiles(formData, files);
      const selectedCourse = String(formData.get("course") || "");
      const customCourse = String(formData.get("customCourse") || "");

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          course: selectedCourse,
          customCourse,
          deadline: String(formData.get("deadline") || ""),
          details: String(formData.get("details") || ""),
          email: String(formData.get("email") || ""),
          files: uploadedFiles,
          name: String(formData.get("name") || ""),
          phone: String(formData.get("phone") || ""),
          subject: String(formData.get("subject") || ""),
        }),
      });
      const contentType = response.headers.get("content-type") || "";
      const result = contentType.includes("application/json")
        ? await response.json()
        : { error: await response.text() };

      if (!response.ok) {
        const rawMessage = result.error || "";
        const isLargeRequest = rawMessage
          .toLowerCase()
          .includes("request entity too large");

        throw new Error(
          isLargeRequest
            ? "Файлът е прекалено голям. Моля, изпратете файл до 4 MB или се свържете през Viber/WhatsApp."
            : rawMessage || "Запитването не беше изпратено."
        );
      }

      form.reset();
      setCourse("");
      setFileNames([]);
      setSubmitState("success");
      setSubmitMessage("Запитването е изпратено успешно.");
    } catch (error) {
      setSubmitState("error");
      setSubmitMessage(
        error instanceof Error
          ? error.message
          : "Запитването не беше изпратено. Моля, опитайте отново."
      );
    }
  }

  return (
    <section className="contact-panel" aria-label="Избор на метод за контакт">
      <div className="method-tabs" role="tablist" aria-label="Метод за контакт">
        {(Object.keys(methodLabels) as ContactMethod[]).map((methodKey) => (
          <button
            aria-selected={method === methodKey}
            className="method-tab"
            key={methodKey}
            onClick={() => setMethod(methodKey)}
            role="tab"
            type="button"
          >
            {methodLabels[methodKey]}
          </button>
        ))}
      </div>

      {method === "email" ? (
        <form className="contact-form" onSubmit={handleEmailSubmit}>
          <div className="form-grid">
            <label>
              Две имена *
              <input name="name" required type="text" />
            </label>
            <label>
              Имейл *
              <input name="email" required type="email" />
            </label>
            <label>
              Тел. номер
              <input name="phone" type="tel" />
            </label>
            <label>
              Курс *
              <select
                name="course"
                onChange={(event) => setCourse(event.target.value)}
                required
                value={course}
              >
                <option value="">Изберете курс</option>
                {courseOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
            {course === "Друго" ? (
              <label>
                Въведете курс *
                <input name="customCourse" required type="text" />
              </label>
            ) : null}
            <label>
              Дисциплина *
              <input name="subject" required type="text" />
            </label>
            <label>
              Краен срок *
              <input name="deadline" required type="date" />
            </label>
            <label className="file-field">
              <span>Файл или изображение</span>
              <input
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar,.png,.jpg,.jpeg"
                className="file-field__input"
                multiple
                name="attachments"
                onChange={(event) =>
                  setFileNames(
                    Array.from(event.target.files || []).map((file) => file.name)
                  )
                }
                type="file"
              />
              <span className="file-field__control">
                <span className="file-field__button">Избери файл</span>
                <span className="file-field__name">
                  {fileNames.length > 0
                    ? `${fileNames.length} избрани файла`
                    : "Няма избрани файлове"}
                </span>
              </span>
              {fileNames.length > 0 ? (
                <span className="file-field__list">{fileNames.join(", ")}</span>
              ) : null}
            </label>
            <p className="contact-email-text">{contactContent.email}</p>
          </div>
          <label>
            Кратко описание
            <textarea
              name="details"
              placeholder="Опишете задачата, изискванията и какво трябва да се предаде."
              rows={4}
            />
          </label>
          <p className="form-note">
            Полетата, отбелязани с *, са задължителни. Файловете се качват
            защитено и в запитването получавам директни линкове към тях.
          </p>
          {submitMessage ? (
            <p className={`form-status form-status--${submitState}`}>
              {submitMessage}
            </p>
          ) : null}
          <button
            className="submit-button"
            disabled={submitState === "sending"}
            type="submit"
          >
            {submitState === "sending" ? "Изпращане..." : "Изпрати по имейл"}
          </button>
        </form>
      ) : null}

      {method === "viber" ? (
        <div className="quick-contact">
          <h2>Запитване през Viber</h2>
          <p className="quick-contact__phone">{contactContent.phoneDisplay}</p>
          <a className="submit-button" href={viberHref}>
            Отвори Viber
          </a>
        </div>
      ) : null}

      {method === "whatsapp" ? (
        <div className="quick-contact">
          <h2>Запитване през WhatsApp</h2>
          <p className="quick-contact__phone">{contactContent.phoneDisplay}</p>
          <a className="submit-button" href={whatsappHref} rel="noreferrer" target="_blank">
            Отвори WhatsApp
          </a>
        </div>
      ) : null}
    </section>
  );
}
