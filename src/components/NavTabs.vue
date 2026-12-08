<template>
  <nav class="tabs" aria-label="Weather views">
    <RouterLink to="/" exact-active-class="active">Current</RouterLink>
    <RouterLink to="/hourly" active-class="active">Hourly</RouterLink>
    <RouterLink to="/forecast" active-class="active">3 Day Forecast</RouterLink>
  </nav>
</template>

<style scoped>
.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 1.25rem;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
}
a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: inherit;
  text-decoration: none;
  opacity: 0.85;
}
a:hover {
  opacity: 1;
  text-decoration: underline;
}
/* Active tab is bold and underlined, not only a color change. */
a.active {
  font-weight: 700;
  opacity: 1;
  text-decoration: underline;
  text-underline-offset: 6px;
  text-decoration-thickness: 3px;
}
</style>
