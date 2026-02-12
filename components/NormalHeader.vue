<template lang="">
  <header class="normal-header">
    <div @click="$router.back()" class="back-btn">
      <span class="material-symbols-outlined"> chevron_left </span>
      <p>Back</p>
    </div>
    <nuxt-link to="/">
      <img src="../assets/images/logo.png" alt="The 100 Bar Shop Logo" />
    </nuxt-link>
    <nuxt-link to="/cart">
      <button ref="cartBtn">
        <span class="material-symbols-outlined"> sell </span>
        Cart
      </button>
    </nuxt-link>
  </header>
</template>
<script>
export default {
  name: "NormalHeader",
};
</script>
<style lang="scss" scoped>
header.normal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 10vh;
  width: 90%;
  margin: auto;

  img {
    height: 80px;
    cursor: pointer;
  }

  a {
    text-decoration: none;
  }

  button {
    padding: 10px 20px;
    background-color: #000;
    color: #fff;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-size: 1rem;
    display: flex;
    align-items: center;
    gap: 5px;

    &:hover {
      background-color: #111;
      scale: 1.08;
    }
  }
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;

  p {
    font-size: 1rem;
    color: #000;
    margin: 0;
  }

  .material-symbols-outlined {
    font-size: 1.5rem;
    color: #000;
  }
}
</style>
