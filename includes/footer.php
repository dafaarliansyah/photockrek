</main>

<footer class="footer">

    <div>
        <a class="brand" href="index.php">
            <img
                src="images/Logo.png"
                alt="Logo PhotoCkrek"
                class="brand-logo"
            >
            Photo<span>Ckrek</span>
        </a>

        <p>Senyum, Klik, Ckrek!</p>
    </div>

    <div class="footer-links">
        <a href="gallery.php">Galeri</a>
        <a href="about.php">Tentang</a>
        <a href="studio.php">PhotoCkrek</a>
    </div>

    <small>
        © <?= date('Y') ?> PhotoCkrek. Made by M. Dafa Arliansyah.
    </small>

</footer>

<script src="<?= asset('js/main.js') ?>"></script>
<script src="<?= asset('js/animations.js') ?>" defer></script>

<?php if (!empty($extraJs)): ?>
    <script src="<?= e(asset($extraJs)) ?>"></script>
<?php endif; ?>

</body>
</html>