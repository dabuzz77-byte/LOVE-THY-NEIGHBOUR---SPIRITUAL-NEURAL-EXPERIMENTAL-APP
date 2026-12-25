package dev.neuralapp.mobile;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

public final class MainActivity extends Activity {
    private static final String SITE_HOST = "buzdyganofgod.freehosting.dev";
    private static final String START_URL = "https://" + SITE_HOST + "/curriculum.html";
    private static final String FAILED_URL = "failedUrl";
    private WebView lessons;
    private ProgressBar loading;
    private LinearLayout errorPanel;
    private String failedUrl;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.rgb(23, 41, 54));
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            if (android.os.Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets bars = insets.getInsets(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            }
            return insets;
        });

        Button curriculum = new Button(this);
        curriculum.setText(R.string.curriculum);
        curriculum.setOnClickListener(view -> openLesson(START_URL));
        root.addView(curriculum);
        loading = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        loading.setIndeterminate(true);
        root.addView(loading, new LinearLayout.LayoutParams(-1, dp(4)));

        errorPanel = new LinearLayout(this);
        errorPanel.setOrientation(LinearLayout.VERTICAL);
        errorPanel.setGravity(Gravity.CENTER);
        errorPanel.setPadding(dp(24), dp(24), dp(24), dp(24));
        TextView message = new TextView(this);
        message.setText(R.string.page_unavailable);
        errorPanel.addView(message);
        Button retry = new Button(this);
        retry.setText(R.string.retry);
        retry.setOnClickListener(view -> openLesson(failedUrl == null ? START_URL : failedUrl));
        errorPanel.addView(retry);
        errorPanel.setVisibility(View.GONE);
        root.addView(errorPanel);

        lessons = new WebView(this);
        configureWebView();
        root.addView(lessons, new LinearLayout.LayoutParams(-1, 0, 1));
        setContentView(root);

        if (state != null && state.getString(FAILED_URL) != null) {
            showFailure(state.getString(FAILED_URL));
        } else if (state == null || lessons.restoreState(state) == null) {
            openLesson(START_URL);
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void configureWebView() {
        WebSettings settings = lessons.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(true);
        lessons.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri target = request.getUrl();
                if (isLessonUrl(target)) {
                    return false;
                }
                if (request.isForMainFrame() && "https".equalsIgnoreCase(target.getScheme())) {
                    openInBrowser(target);
                }
                return true;
            }

            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                failedUrl = null;
                loading.setVisibility(View.VISIBLE);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                loading.setVisibility(View.INVISIBLE);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) {
                    showFailure(request.getUrl().toString());
                }
            }

            @Override
            public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse response) {
                if (request.isForMainFrame() && response.getStatusCode() >= 400) {
                    showFailure(request.getUrl().toString());
                }
            }
        });
    }

    private static boolean isLessonUrl(Uri uri) {
        return "https".equalsIgnoreCase(uri.getScheme())
                && SITE_HOST.equalsIgnoreCase(uri.getHost())
                && (uri.getPort() == -1 || uri.getPort() == 443);
    }

    private void openInBrowser(Uri target) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, target));
        } catch (ActivityNotFoundException error) {
            Toast.makeText(this, R.string.browser_unavailable, Toast.LENGTH_SHORT).show();
        }
    }

    private void openLesson(String url) {
        failedUrl = null;
        errorPanel.setVisibility(View.GONE);
        lessons.setVisibility(View.VISIBLE);
        lessons.loadUrl(isLessonUrl(Uri.parse(url)) ? url : START_URL);
    }

    private void showFailure(String url) {
        failedUrl = url;
        lessons.setVisibility(View.GONE);
        errorPanel.setVisibility(View.VISIBLE);
        loading.setVisibility(View.INVISIBLE);
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    @Override
    public void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        lessons.saveState(state);
        state.putString(FAILED_URL, failedUrl);
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (lessons.canGoBack()) {
            failedUrl = null;
            errorPanel.setVisibility(View.GONE);
            lessons.setVisibility(View.VISIBLE);
            lessons.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        ((LinearLayout) lessons.getParent()).removeView(lessons);
        lessons.destroy();
        super.onDestroy();
    }
}
