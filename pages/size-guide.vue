<template>
  <section class="size-page" ref="sizeSection">
    <div class="container">
      <!-- HEADER -->
      <header class="header">
        <h1>Size Guide</h1>
        <p>
          Please review measurements carefully before ordering. Exchanges are
          subject to our store credit policy.
        </p>
      </header>

      <!-- HOW TO MEASURE -->
      <div class="measure-card">
        <h2>How to Measure</h2>
        <ul>
          <li><strong>Chest:</strong> Measure around the fullest part.</li>
          <li>
            <strong>Waist:</strong> Measure around your natural waistline.
          </li>
          <li><strong>Hips:</strong> Measure around the widest part.</li>
          <li>
            <strong>Length:</strong> Measure from shoulder to desired length.
          </li>
        </ul>
      </div>

      <!-- T-SHIRTS -->
      <div class="table-card">
        <h2>T-Shirts / Long Sleeve / Jerseys</h2>
        <table>
          <thead>
            <tr>
              <th>Size</th>
              <th>Chest (inches)</th>
              <th>Length (inches)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>S</td>
              <td>36–38</td>
              <td>27</td>
            </tr>
            <tr>
              <td>M</td>
              <td>38–40</td>
              <td>28</td>
            </tr>
            <tr>
              <td>L</td>
              <td>40–42</td>
              <td>29</td>
            </tr>
            <tr>
              <td>XL</td>
              <td>42–44</td>
              <td>30</td>
            </tr>
            <tr>
              <td>XXL</td>
              <td>44–46</td>
              <td>31</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- SHORTS / JOGGERS -->
      <div class="table-card">
        <h2>Shorts / Joggers</h2>
        <table>
          <thead>
            <tr>
              <th>Size</th>
              <th>Waist (inches)</th>
              <th>Length (inches)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>S</td>
              <td>28–30</td>
              <td>18</td>
            </tr>
            <tr>
              <td>M</td>
              <td>30–32</td>
              <td>19</td>
            </tr>
            <tr>
              <td>L</td>
              <td>32–34</td>
              <td>20</td>
            </tr>
            <tr>
              <td>XL</td>
              <td>34–36</td>
              <td>21</td>
            </tr>
            <tr>
              <td>XXL</td>
              <td>36–38</td>
              <td>22</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- DRESSES -->
      <div class="table-card">
        <h2>Dresses</h2>
        <table>
          <thead>
            <tr>
              <th>Size</th>
              <th>Bust (inches)</th>
              <th>Waist (inches)</th>
              <th>Hips (inches)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>S</td>
              <td>34–36</td>
              <td>26–28</td>
              <td>36–38</td>
            </tr>
            <tr>
              <td>M</td>
              <td>36–38</td>
              <td>28–30</td>
              <td>38–40</td>
            </tr>
            <tr>
              <td>L</td>
              <td>38–40</td>
              <td>30–32</td>
              <td>40–42</td>
            </tr>
            <tr>
              <td>XL</td>
              <td>40–42</td>
              <td>32–34</td>
              <td>42–44</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- NOTE -->
      <div class="note">
        Sizes may vary slightly depending on supplier. If unsure, we recommend
        choosing one size up for a more relaxed fit.
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from "vue";

const { $gsap } = useNuxtApp();
const sizeSection = ref(null);

onMounted(() => {
  $gsap.from(".header", {
    y: 30,
    opacity: 0,
    duration: 0.7,
    ease: "power3.out",
  });

  $gsap.from(".measure-card, .table-card, .note", {
    y: 40,
    opacity: 0,
    stagger: 0.15,
    duration: 0.7,
    delay: 0.2,
    ease: "power3.out",
  });
});
</script>

<style scoped lang="scss">
.size-page {
  width: 90%;
  max-width: 1000px;
  margin: 6rem auto;
}

.container {
  display: flex;
  flex-direction: column;
  gap: 3rem;
}

/* HEADER */
.header {
  text-align: center;

  h1 {
    font-size: clamp(1.8rem, 4vw, 2.4rem);
    font-weight: 700;
  }

  p {
    color: #666;
    margin-top: 0.6rem;
  }
}

/* CARD STYLES */
.measure-card,
.table-card {
  background: #fff;
  border-radius: 18px;
  padding: 2rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.05);
}

.measure-card ul {
  padding-left: 1.2rem;
  line-height: 1.8;
}

/* TABLE */
table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 1rem;
}

th,
td {
  padding: 0.8rem;
  text-align: left;
  font-size: 0.9rem;
}

thead {
  background: #f4f4f4;
}

tbody tr:not(:last-child) {
  border-bottom: 1px solid #eee;
}

/* NOTE */
.note {
  background: #f9f9f9;
  padding: 1.5rem;
  border-radius: 14px;
  font-size: 0.9rem;
  color: #555;
}

/* MOBILE */
@media (max-width: 768px) {
  .size-page {
    margin: 4rem auto;
  }

  table {
    font-size: 0.85rem;
  }
}
</style>
