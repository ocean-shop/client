import type { SocialAuthProvider } from "@/app/shared/auth/types/auth.types";

export const LOGIN_SOCIAL_STEP_TITLES: Record<SocialAuthProvider, string> = {
  google: "Підтвердіть вхід через Google",
  facebook: "Підтвердіть вхід через Facebook",
};
export const LOGIN_SOCIAL_STEP_DESCRIPTIONS: Record<SocialAuthProvider, string> = {
  google:
    "Ми відкрили вікно Google. Оберіть акаунт і дозвольте доступ до імені та email. Якщо акаунта в Ocean ще немає, ми створимо його автоматично.",
  facebook:
    "Ми відкрили вікно Facebook. Оберіть акаунт і дозвольте доступ до імені та email. Якщо акаунта в Ocean ще немає, ми створимо його автоматично.",
};
export const LOGIN_SOCIAL_STEP_SIGNING_IN_TITLE = "Входимо…";
export const LOGIN_SOCIAL_STEP_SIGNING_IN_DESCRIPTION =
  "Перевіряємо дані акаунта. Це займе кілька секунд.";
export const LOGIN_SOCIAL_STEP_POPUP_HINT =
  "Вікно не з'явилося? Дозвольте спливаючі вікна для цього сайту і спробуйте ще раз.";
export const LOGIN_SOCIAL_STEP_RETRY_LABEL = "Відкрити вікно ще раз";
export const LOGIN_SOCIAL_STEP_BACK_LABEL = "Увійти інакше";

export const LOGIN_SOCIAL_STEP_CLASS_NAME =
  "flex flex-col items-center gap-[18px] pt-3 pb-1 text-center";
export const LOGIN_SOCIAL_STEP_ICON_CLASS_NAME =
  "flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-accent";
export const LOGIN_SOCIAL_STEP_TITLE_CLASS_NAME = "text-lg font-semibold text-foreground";
export const LOGIN_SOCIAL_STEP_DESCRIPTION_CLASS_NAME =
  "text-sm leading-[1.55] text-pretty text-muted";
export const LOGIN_SOCIAL_STEP_PROGRESS_CLASS_NAME = "w-full overflow-hidden rounded-sm";
export const LOGIN_SOCIAL_STEP_HINT_CLASS_NAME = "text-[13px] text-muted-light";
export const LOGIN_SOCIAL_STEP_RETRY_CLASS_NAME = "h-12 w-full !border-[1.5px] text-[14.5px]";
export const LOGIN_SOCIAL_STEP_BACK_CLASS_NAME =
  "h-11 w-full !gap-1.5 text-[14.5px] hover:text-accent-dark";
