import {Image, Pressable, SafeAreaView, StyleSheet, Text} from "react-native";
import {AppAssets} from "../../../core/constants/AppAssets";
import {AppTheme} from "../../../core/theme/AppTheme.tsx";
import TextFromFieldComponent from "../components/TextFromFieldComponenet.tsx";
import {useState} from "react";
import AuthButtonComponent from "../components/AuthButtonCompoenent.tsx";
import {loginUser, registerUser} from "../api/AuthApiClient.ts";
import {showNotification} from "../../../core/util/SnackBarMessage.tsx";

const style = StyleSheet.create({

    image: {
        width: "50%",
        alignSelf: "center",
    }
})

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;

interface LoginScreenState {
    email: string,
    password: string,
    emailError: string | undefined,
    passwordError: string | undefined,
    passwordVisible: boolean,
    isLoading: boolean,
}

// @ts-ignore
export default function LoginScreen({navigation}) {

    const [state, setState] = useState<LoginScreenState>({
        email: "john4321@gmail.com",
        password: "P@ssw0rd",
        emailError: undefined,
        passwordError: undefined,
        passwordVisible: false,
        isLoading: false,
    })


    // @ts-ignore
    return <SafeAreaView style={AppTheme.authScreen}>
        <Image source={AppAssets.routeLogoWhite} style={style.image} resizeMode={"contain"}/>
        <Text style={[
            AppTheme.titleLarge,
            {paddingHorizontal: 16}
        ]}>Welcome Back To Route</Text>

        <Text style={[
            AppTheme.bodyLarge,
            {paddingHorizontal: 16, marginTop: 8}
        ]}>Please sign in with your mail</Text>

        <TextFromFieldComponent
            value={state.email}
            placeholder={"Enter your email address"}
            label={"Email"}
            error={state.emailError}
            isPassword={false}
            isVisiaible={true}
            onChange={(value: string) => {
                if (value.includes("@")) {
                    setState(prevState => ({
                        ...prevState,
                        emailError: undefined,
                    }))
                } else {
                    setState(prevState => ({
                        ...prevState,
                        emailError: "Invalid Email Address",
                    }))
                }
                setState(prevState => ({
                    ...prevState,
                    email: value,
                }))
            }}
        />

        <TextFromFieldComponent
            value={state.password}
            placeholder={"Enter your Password"}
            label={"Password"}
            error={state.passwordError}
            isPassword={true}
            isVisiaible={state.passwordVisible}
            onPasswordChange={(value) => {
                setState(prevState => ({
                    ...prevState,
                    passwordVisible: value,
                }))
            }}
            onChange={(value: string) => {
                if (PASSWORD_REGEX.test(value)) {
                    setState(prevState => ({
                        ...prevState,
                        passwordError: undefined,
                    }))
                } else {
                    setState(prevState => ({
                        ...prevState,
                        passwordError: "Invalid Password",
                    }))
                }
                setState(prevState => ({
                    ...prevState,
                    password: value,
                }))
            }}
        />

        <AuthButtonComponent
            title={"Login"}
            isLoading={state.isLoading}
            onPress={async () => {
                setState(prevState => ({
                    ...prevState,
                    isLoading: true,
                }))

                try {
                    let response = await loginUser({
                        email: state.email,
                        password: state.password,
                    })
                    if (response.statusMsg === "fail") {
                        showNotification(response.message ?? "")
                    } else {
                        navigation.replace("HomeScreen")
                    }
                } catch (e) {
                    showNotification("Invalid Credentials")
                } finally {
                    setState(prevState => ({
                        ...prevState,
                        isLoading: false,
                    }))
                }
            }}/>


        <Pressable onPress={() => {
            navigation.navigate("RegistrationScreen")
        }}>
            <Text style={[
                AppTheme.bodyLarge,
                {
                    alignSelf: "center",
                    margin: 16,
                }
            ]}>Don’t have an account? Create Account</Text>
        </Pressable>
    </SafeAreaView>
}