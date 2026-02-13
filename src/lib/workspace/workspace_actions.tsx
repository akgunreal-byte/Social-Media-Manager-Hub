
import { useRouter } from "next/navigation";
import { bootstrapWorkspace } from "@/lib/workspace/bootstrapClient";
import { auth } from "@/lib/firebase/firebase-config";

export function useWorkspaceActions() {
  const router = useRouter();

  const handleCreateWorkspace = async () => {
    try {
      const user = auth.currentUser;
      if (!user) {
        alert("Not logged in");
        return;
      }
      const result = await bootstrapWorkspace(user);
      alert("Workspace created successfully ✅");
      router.push(`/admin/workspace/home?ws=${result.activeWorkspaceId}`);
    } catch (err) {
      console.error(err);
      alert("Failed to create workspace");
    }
  };

  const handleCreatePost = async () => {
    try {
      const user = auth.currentUser;
      if (!user) {
        alert("Not logged in");
        return;
      }
      const result = await bootstrapWorkspace(user);
      router.push(`/admin/workflow/article?ws=${result.activeWorkspaceId}`);
    } catch (err) {
      console.error(err);
      alert("Failed to create workspace");
    }
  };

  return { handleCreateWorkspace, handleCreatePost };
}
