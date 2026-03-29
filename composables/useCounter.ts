export function useCounter(target: number, duration = 1500) {
  const count = ref(0)
  const isAnimating = ref(false)

  function animate() {
    if (isAnimating.value) return
    isAnimating.value = true
    const startTime = performance.now()
    const startValue = 0

    function update(currentTime: number) {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      count.value = Math.floor(startValue + (target - startValue) * eased)

      if (progress < 1) {
        requestAnimationFrame(update)
      } else {
        count.value = target
        isAnimating.value = false
      }
    }

    requestAnimationFrame(update)
  }

  return { count, animate }
}
