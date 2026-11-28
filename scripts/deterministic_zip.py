"""Stable ZIP metadata for reproducible offline teaching-resource packages."""
import zipfile


class StableZipFile(zipfile.ZipFile):
    def open(self, name, mode='r', pwd=None, *, force_zip64=False):
        if mode == 'w':
            if not isinstance(name, zipfile.ZipInfo):
                name = zipfile.ZipInfo(name)
                name.compress_type = self.compression
                name._compresslevel = self.compresslevel
            name.date_time = (2026, 11, 28, 0, 0, 0)
            name.create_system = 3
            name.external_attr = 0o100644 << 16
        return super().open(name, mode, pwd, force_zip64=force_zip64)
