export default defineNuxtPlugin(() => {
  const router = useRouter();

  let currentPosition = window.history.state?.position ?? 0;

  router.beforeEach((to) => {
    const nextPosition = window.history.state?.position ?? currentPosition;

    const isBack = nextPosition < currentPosition;

    to.meta.pageTransition = { name: isBack ? "slide-left" : "slide-right", mode: "default" };
  });

  router.afterEach((_to, _from, failure) => {
    if (!failure) {
      currentPosition = window.history.state?.position ?? currentPosition;
    }
  });
});
