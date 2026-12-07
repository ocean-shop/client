import { requireAuthUser } from "@/app/shared/auth/helpers/require-auth-user";
import { CABINET_SESSIONS_PATH } from "../../constants/cabinet.constants";
import { getUserSessions } from "./api/get-user-sessions";
import { CabinetSessions } from "./components/cabinet-sessions/cabinet-sessions";
import { toUserSessionViewsHelper } from "./helpers/to-user-session-views";

const CabinetSessionsPage = async () => {
  await requireAuthUser(CABINET_SESSIONS_PATH);
  const sessions = await getUserSessions();

  return <CabinetSessions sessions={toUserSessionViewsHelper(sessions)} />;
};

export default CabinetSessionsPage;
