import {Animated, Image, SafeAreaView, StyleSheet, Text, View} from "react-native";
import {AppAssets} from "../../../core/constants/AppAssets";
import {AppTheme} from "../../../core/theme/AppTheme.tsx";
import {useState} from "react";
import TextFromFieldComponent from "../components/TextFromFieldComponenet.tsx";
import AuthButtonComponent from "../components/AuthButtonCompoenent.tsx";
import {registerUser} from "../api/AuthApiClient.ts";
import {showNotification} from "../../../core/util/SnackBarMessage.tsx";
import ScrollView = Animated.ScrollView;

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
const FULL_NAME_REGEX = /^[\p{L}\p{M}]+(?:['.\-\s][\p{L}\p{M}]+)+$/u;
const PHONE_REGEX = /^(01[0125]\d{8}|(\+20|20)1[0125]\d{8})$/u;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;


const style = StyleSheet.create({
    image: {
        width: "50%",
        alignSelf: "center",
    }
})


interface RegistrationScreenState {
    name: string,
    phone: string,
    email: string,
    password: string,
    nameError: string | undefined,
    phoneError: string | undefined,
    emailError: string | undefined,
    passwordError: string | undefined,
    passwordVisible: boolean,
    isLoading: boolean,
}

// @ts-ignore
export default function RegistrationScreen({navigation}) {
    const [state, setState] = useState<RegistrationScreenState>({
        name: "John Safwat",
        phone: "01010101010",
        email: "john@gmail.com",
        password: "P@ssw0rd",
        nameError: undefined,
        phoneError: undefined,
        emailError: undefined,
        passwordError: undefined,
        passwordVisible: false,
        isLoading: false,
    })

    return <SafeAreaView style={AppTheme.authScreen}>
        <ScrollView>
            <Image source={AppAssets.routeLogoWhite} style={style.image} resizeMode={"contain"}/>
            <Text style={[
                AppTheme.titleLarge,
                {paddingHorizontal: 16}
            ]}>Welcome To Route</Text>

            <Text style={[
                AppTheme.bodyLarge,
                {paddingHorizontal: 16, marginTop: 8}
            ]}>Please sign Up with your mail</Text>

            <TextFromFieldComponent
                value={state.name}
                placeholder={"Enter your Full Name"}
                label={"Full Name"}
                error={state.nameError}
                isPassword={false}
                isVisiaible={true}
                onChange={(value: string) => {
                    if (!FULL_NAME_REGEX.test(value)) {
                        setState(prevState => ({
                            ...prevState,
                            nameError: "Invalid Name",
                            name: value,
                        }))
                    } else {
                        setState(prevState => ({
                            ...prevState,
                            nameError: undefined,
                            name: value,
                        }))
                    }
                }}
            />

            <TextFromFieldComponent
                value={state.phone}
                placeholder={"Enter your Phone"}
                label={"Phone"}
                error={state.phoneError}
                isPassword={false}
                isVisiaible={true}
                onChange={(value: string) => {
                    if (!PHONE_REGEX.test(value)) {
                        setState(prevState => ({
                            ...prevState,
                            phoneError: "Invalid phone",
                            phone: value,
                        }))
                    } else {
                        setState(prevState => ({
                            ...prevState,
                            phoneError: undefined,
                            phone: value,
                        }))
                    }
                }}
            />


            <TextFromFieldComponent
                value={state.email}
                placeholder={"Enter your Email"}
                label={"Email"}
                error={state.emailError}
                isPassword={false}
                isVisiaible={true}
                onChange={(value: string) => {
                    if (!EMAIL_REGEX.test(value)) {
                        setState(prevState => ({
                            ...prevState,
                            emailError: "Invalid Email",
                            email: value,
                        }))
                    } else {
                        setState(prevState => ({
                            ...prevState,
                            emailError: undefined,
                            email: value,
                        }))
                    }
                }}
            />

            <TextFromFieldComponent
                value={state.password}
                placeholder={"Enter your password"}
                label={"Password"}
                error={state.passwordError}
                isPassword={true}
                isVisiaible={state.passwordVisible}
                onPasswordChange={(value) => {
                    setState(prevState => ({
                        ...prevState,
                        passwordVisible: value
                    }))
                }}
                onChange={(value: string) => {
                    if (!PASSWORD_REGEX.test(value)) {
                        setState(prevState => ({
                            ...prevState,
                            passwordError: "Invalid Password",
                            password: value,
                        }))
                    } else {
                        setState(prevState => ({
                            ...prevState,
                            passwordError: undefined,
                            password: value,
                        }))
                    }
                }}
            />

            <AuthButtonComponent
                title={"Register"}
                isLoading={state.isLoading}
                onPress={async () => {
                    setState(prevState => ({
                        ...prevState,
                        isLoading: true,
                    }))

                    try {
                        let response = await registerUser({
                            email: state.email,
                            phone: state.phone,
                            password: state.password,
                            rePassword: state.password,
                            name: state.name,
                        })
                        if (response.statusMsg === "fail") {
                            showNotification(response.message ?? "")
                        } else {
                            navigation.goBack()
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

            <View style={{height:400}}/>
        </ScrollView>

    </SafeAreaView>

}