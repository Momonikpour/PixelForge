import numpy as np, pytest
from conftest import make_image
from app.algorithms.interpolation import ALGORITHMS, resize_image
from app.algorithms.sharpening import laplacian_sharpness, unsharp_mask
from app.algorithms.denoising import bilateral_filter, median_filter
from app.algorithms.contrast import apply_clahe


@pytest.mark.parametrize("name", list(ALGORITHMS))
def test_each_interpolation_output_shape(name):
    out = ALGORITHMS[name](make_image(40, 30), (120, 90))
    assert out.shape == (90, 120, 3) and out.dtype == np.uint8   # (h, w, c)


def test_nearest_invents_no_new_colours():
    img = make_image(20, 20)
    out = ALGORITHMS["nearest"](img, (60, 60))
    assert {tuple(p) for p in out.reshape(-1, 3)} <= {tuple(p) for p in img.reshape(-1, 3)}


def test_shrinking_uses_area_and_original_untouched():
    img = make_image(100, 100); before = img.copy()
    out = resize_image(img, (50, 50), "lanczos")
    assert out.shape == (50, 50, 3) and np.array_equal(img, before)


def test_unknown_method():
    with pytest.raises(ValueError):
        resize_image(make_image(10, 10), (20, 20), "magic")


def test_sharpening_increases_laplacian_and_zero_is_identity():
    blurry = resize_image(make_image(60, 60), (180, 180), "bilinear")
    assert laplacian_sharpness(unsharp_mask(blurry, 1.5)) > laplacian_sharpness(blurry)
    assert np.array_equal(unsharp_mask(blurry, 0), blurry)


def test_median_removes_salt_and_pepper():
    img = np.full((50, 50, 3), 100, np.uint8); img[10, 10] = 255; img[20, 30] = 0
    assert median_filter(img, 3).max() == 100 and median_filter(img, 3).min() == 100
    with pytest.raises(ValueError):
        median_filter(img, 4)


def test_bilateral_keeps_edge_better_than_blur():
    img = np.zeros((40, 40, 3), np.uint8); img[:, 20:] = 200
    out = bilateral_filter(img, 7, 30, 30)
    assert out[20, 18, 0] < 20 and out[20, 22, 0] > 180


def test_clahe_raises_contrast_of_flat_image():
    rng = np.random.default_rng(0)
    img = (120 + rng.integers(0, 10, (64, 64, 3))).astype(np.uint8)
    assert apply_clahe(img).std() > img.std()
