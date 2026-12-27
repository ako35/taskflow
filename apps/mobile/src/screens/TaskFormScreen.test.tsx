import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import type { Task } from "@taskflow/shared";
import TaskFormScreen from "./TaskFormScreen";
import { createTask, updateTask } from "../lib/api";

jest.mock("../lib/api", () => ({
  createTask: jest.fn().mockResolvedValue({}),
  updateTask: jest.fn().mockResolvedValue({}),
  deleteTask: jest.fn(),
  refineText: jest.fn(),
  fetchWorkspaceMembers: jest.fn().mockResolvedValue([]),
}));
jest.mock("../context/AuthContext", () => ({
  useAuth: () => ({ idToken: "token" }),
}));
jest.mock("../theme/ThemeContext", () => ({
  useTheme: () => ({ mode: "dark", colors: {} }),
}));
jest.mock("../components/CommentSection", () => () => null);
// Paket yalnızca ESM (.mjs) yayınlıyor; Jest bunu dönüştürmüyor.
jest.mock("lucide-react-native", () => ({
  Sparkles: () => null,
  Trash2: () => null,
}));

// İlk render yavaş makinelerde varsayılan 5 saniyeye yaklaşıyor.
jest.setTimeout(15000);

const remindAt = "2026-12-28T03:39:00.000Z";

async function renderForm(task?: Partial<Task>) {
  const props = {
    route: { params: { task, workspaceId: "ws-1", isOwner: true } },
    navigation: { goBack: jest.fn() },
  } as unknown as React.ComponentProps<typeof TaskFormScreen>;
  await render(<TaskFormScreen {...props} />);
}

describe("TaskFormScreen aylık tekrar", () => {
  beforeEach(() => jest.clearAllMocks());

  it("mevcut görevde tekrarı açıp kaydeder", async () => {
    await renderForm({ id: 7, title: "Kira", remindAt });

    const repeat = screen.getByLabelText("Her ay tekrarla");
    expect(repeat.props.value).toBe(false);
    await fireEvent(repeat, "valueChange", true);
    await fireEvent.press(screen.getByText("Kaydet"));

    await waitFor(() =>
      expect(updateTask).toHaveBeenCalledWith(
        "token",
        7,
        expect.objectContaining({ remindAt, remindMonthly: true }),
      ),
    );
  });

  it("web'den açılmış tekrarı korur, tarih temizlenince kapatır", async () => {
    await renderForm({ id: 7, title: "Kira", remindAt, remindMonthly: true });

    expect(screen.getByLabelText("Her ay tekrarla").props.value).toBe(true);
    await fireEvent.press(screen.getByText("Temizle"));
    expect(screen.queryByLabelText("Her ay tekrarla")).toBeNull();
    await fireEvent.press(screen.getByText("Kaydet"));

    await waitFor(() =>
      expect(updateTask).toHaveBeenCalledWith(
        "token",
        7,
        expect.objectContaining({ remindAt: null, remindMonthly: false }),
      ),
    );
  });

  it("yeni görevde seçenek yalnızca tarih seçilince çıkar", async () => {
    await renderForm();

    expect(screen.queryByLabelText("Her ay tekrarla")).toBeNull();
    await fireEvent.changeText(
      screen.getByPlaceholderText("Görev adını yazın"),
      "Fatura",
    );
    await fireEvent.press(screen.getByText("Yarın 09:00"));
    await fireEvent(screen.getByLabelText("Her ay tekrarla"), "valueChange", true);
    await fireEvent.press(screen.getByText("Kaydet"));

    await waitFor(() =>
      expect(createTask).toHaveBeenCalledWith(
        "token",
        expect.objectContaining({ title: "Fatura", remindMonthly: true }),
      ),
    );
  });
});
