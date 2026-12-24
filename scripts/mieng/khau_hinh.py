# Trọng số các nét mặt cho từng khẩu hình (đơn vị dm).
# _dep/_hep: khép môi theo chiều dọc/ngang; _chu: chu môi; _dau/_lung/_ra: đầu lưỡi, lưng lưỡi nâng, lưỡi đưa ra; _ham: độ mở hàm
KHAU_HINH = {
 'nghi': {'_khep': 1, 'corner-puller': .3},
 'a':  {'open': .66, 'corner-puller': .1},
 'e':  {'open': .44, 'retraction': .5, 'corner-puller': .25, '_lung': .03},
 'e2':  {'open': .28, 'retraction': .6, 'corner-puller': .25, '_lung': .06},
 'i':  {'open': .14, 'retraction': .8, 'corner-puller': .3, 'depression': .25, '_lung': .08, '_ham': .10},
 'u2':  {'open': .14, 'retraction': .3, 'depression': .3, '_ham': .10},
 'o3':  {'open': .34, 'corner-puller': .05},
 'o':  {'open': .50, 'pursing': .5, '_dep': .12, '_hep': .10, '_chu': .03},
 'o2':  {'open': .36, 'pursing': .7, '_dep': .25, '_hep': .16, '_chu': .06},
 'u':  {'open': .24, 'pursing': .85, '_dep': .42, '_hep': .28, '_chu': .09},
 'moi': {'_khep': 1, 'compression': .7, 'elevation': .1},
 'rang-moi': {'open': .10, 'elevation': .5, '_moi_duoi': 1, '_ham': .12},
 'dau-luoi': {'open': .26, 'retraction': .15, 'depression': .2, '_dau': .13, '_ra': .02},
 'l':  {'open': .46, 'corner-puller': .1, '_dau': .25, '_ra': .05, '_be': -.25},
 'x':  {'open': .08, 'retraction': .6, 'corner-puller': .25, 'depression': .5, 'elevation': .4, '_ham': 0},
 's':  {'open': .12, 'pursing': .45, 'depression': .5, 'elevation': .4, '_chu': .05, '_ham': .02},
 'mat-luoi': {'open': .18, 'retraction': .2, 'depression': .3, 'elevation': .2, '_lung': .09},
 'cuoi-luoi': {'open': .38, 'corner-puller': .1, '_lung': .10, '_dau': -.02},
 'h':  {'open': .46, 'corner-puller': .1},
}
