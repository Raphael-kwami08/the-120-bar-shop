<template lang="">
  <header class="normal-header">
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
    height: 120px;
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
</style>
